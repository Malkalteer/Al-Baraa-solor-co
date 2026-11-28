import fs from 'node:fs/promises';
import { Router } from 'express';
import { z } from 'zod';
import { GoogleGenAI } from '@google/genai';
import { getSettings } from '../models/Settings.js';
import { Service, Project, Product, Package, Faq, Testimonial, Warranty } from '../models/Content.js';
import { Order, ORDER_SOURCES, SERVICE_TYPES, nextOrderNumber } from '../models/Order.js';
import { ah, normalizePhone, samePhone } from '../utils/helpers.js';
import { chatLimiter, fileUrl, imageUpload, lookupLimiter, orderLimiter } from '../middleware/index.js';
import { config } from '../config.js';

const r = Router();
const active = { active: true };
const sort = { order: 1, createdAt: -1 };

/* ------------------------------------------------------------------ */
/* Site content (everything the public site needs, in one request)     */
/* ------------------------------------------------------------------ */
r.get(
  '/site',
  ah(async (_req, res) => {
    const [settings, services, projects, products, packages, faqs, testimonials] = await Promise.all([
      getSettings(),
      Service.find(active).sort(sort),
      Project.find(active).sort(sort),
      Product.find(active).sort(sort),
      Package.find(active).sort(sort),
      Faq.find(active).sort(sort),
      Testimonial.find(active).sort(sort),
    ]);
    const s = settings.toJSON();
    delete s.whatsappTemplates;
    s.ai = { enabled: Boolean(s.ai?.enabled && config.gemini.apiKey) };
    res.set('Cache-Control', 'no-cache');
    res.json({ settings: s, services, projects, products, packages, faqs, testimonials });
  })
);

/* ------------------------------------------------------------------ */
/* Orders                                                              */
/* ------------------------------------------------------------------ */
const num = z.coerce.number().finite().min(0).max(1e7);
const str = (max) => z.string().trim().max(max).optional().default('');

export const orderInputSchema = z.object({
  name: z.string().trim().min(2, 'الاسم قصير جداً').max(80),
  phone: z
    .string()
    .trim()
    .max(25)
    .refine((v) => normalizePhone(v).length >= 9, 'رقم الهاتف غير صحيح'),
  governorate: str(40),
  city: str(80),
  address: str(200),
  serviceType: z.enum(SERVICE_TYPES).default('home'),
  source: z.enum(ORDER_SOURCES).default('form'),
  message: str(2000),
  details: z
    .object({
      monthlyKwh: num.optional(),
      appliances: z
        .array(
          z.object({
            name: z.string().trim().max(60),
            watts: num,
            qty: num,
            hoursDay: z.coerce.number().min(0).max(24),
            hoursNight: z.coerce.number().min(0).max(24),
          })
        )
        .max(60)
        .optional(),
      system: z
        .object({
          dailyKwh: num,
          panels: num,
          panelWatt: num,
          inverterKw: num,
          batteryKwh: num,
          estimatedCostUsd: num,
        })
        .partial()
        .optional(),
      packageId: str(40),
      packageName: str(120),
      productId: str(40),
      productName: str(120),
      serialNumber: str(60),
    })
    .optional()
    .default({}),
  website: z.string().max(0, 'invalid').optional(), // honeypot
});

r.post(
  '/orders',
  orderLimiter,
  imageUpload.array('images', 3),
  ah(async (req, res) => {
    let input;
    try {
      // multipart requests send the JSON as a "payload" field
      const raw = req.is('multipart/form-data') ? JSON.parse(req.body.payload || '{}') : req.body;
      input = orderInputSchema.parse(raw);
    } catch (err) {
      // don't keep images of rejected requests
      await Promise.all((req.files || []).map((f) => fs.unlink(f.path).catch(() => {})));
      if (err instanceof SyntaxError) return res.status(400).json({ error: 'بيانات غير صالحة' });
      throw err;
    }
    const source = input.source === 'manual' ? 'form' : input.source;

    const order = await Order.create({
      number: await nextOrderNumber(),
      customer: {
        name: input.name,
        phone: normalizePhone(input.phone),
        governorate: input.governorate,
        city: input.city,
        address: input.address,
      },
      serviceType: input.serviceType,
      source,
      message: input.message,
      details: input.details,
      images: (req.files || []).map(fileUrl),
      statusHistory: [{ status: 'new', note: 'تم استلام الطلب من الموقع' }],
    });

    res.status(201).json({ number: order.number, id: order._id, createdAt: order.createdAt });
  })
);

r.get(
  '/orders/track',
  lookupLimiter,
  ah(async (req, res) => {
    const number = String(req.query.number || '').trim().toUpperCase();
    const phone = String(req.query.phone || '');
    const order = number ? await Order.findOne({ number: number.startsWith('BR-') ? number : `BR-${number}` }) : null;
    if (!order || !samePhone(order.customer.phone, phone)) {
      return res.status(404).json({ error: 'لم يتم العثور على طلب بهذا الرقم ورقم الهاتف' });
    }
    res.json({
      number: order.number,
      name: order.customer.name,
      serviceType: order.serviceType,
      status: order.status,
      createdAt: order.createdAt,
      scheduledAt: order.scheduledAt,
      history: order.statusHistory.map((h) => ({ status: h.status, at: h.at })),
    });
  })
);

/* ------------------------------------------------------------------ */
/* Warranty lookup                                                     */
/* ------------------------------------------------------------------ */
r.get(
  '/warranty/:serial',
  lookupLimiter,
  ah(async (req, res) => {
    const serial = String(req.params.serial || '').trim().toUpperCase().slice(0, 60);
    const w = serial ? await Warranty.findOne({ serialNumber: serial }) : null;
    if (!w) return res.status(404).json({ error: 'لا توجد كفالة مسجلة بهذا الرقم' });
    const endDate = new Date(w.installDate);
    endDate.setFullYear(endDate.getFullYear() + (w.warrantyYears || 0));
    const [first] = w.customerName.split(' ');
    res.json({
      serialNumber: w.serialNumber,
      customerName: `${first} ***`,
      system: w.system,
      installDate: w.installDate,
      warrantyYears: w.warrantyYears,
      endDate,
      valid: endDate > new Date(),
      nextMaintenanceAt: w.nextMaintenanceAt,
    });
  })
);

/* ------------------------------------------------------------------ */
/* AI consultant (key stays on the server)                             */
/* ------------------------------------------------------------------ */
const chatSchema = z.object({
  messages: z
    .array(z.object({ role: z.enum(['user', 'model']), text: z.string().trim().min(1).max(1500) }))
    .min(1)
    .max(30),
});

let aiClient = null;

async function buildSystemPrompt() {
  const [s, packages, services] = await Promise.all([
    getSettings(),
    Package.find(active).sort(sort).lean(),
    Service.find(active).sort(sort).lean(),
  ]);
  const p = s.pricing || {};
  const pkgText = packages
    .map((x) => `- ${x.name}: ${x.capacityKw} كيلو واط، ${x.panels} ألواح، إنفرتر ${x.inverterKw} كيلو، بطارية ${x.batteryKwh} كيلو واط ساعي${x.showPrice && x.priceUsd ? `، السعر التقريبي ${x.priceUsd}$` : ''}. مناسبة لـ: ${x.suitableFor}`)
    .join('\n');
  return `أنت مستشار طاقة شمسية خبير تعمل لدى شركة "${s.company?.name}" في سوريا.
مهمتك: مساعدة الزبائن على فهم منظومات الطاقة الشمسية وتقدير احتياجهم حسب أجهزتهم، واقتراح الحل المناسب.
الأسلوب: مهني، ودود، مختصر، تقني بشكل مبسط. اللغة: العربية (يمكن استخدام اللهجة السورية باحترافية). استخدم "نحن" عند الحديث عن الشركة.
خدماتنا:
${services.map((x) => `- ${x.title}: ${x.description}`).join('\n')}
باقاتنا الحالية:
${pkgText || '- تواصل مع المبيعات لمعرفة الباقات'}
معطيات حسابية: قدرة اللوح ${p.panelWatt} واط، ساعات الشمس الفعالة ${p.sunHours} ساعة يومياً، كفاءة النظام ${Math.round((p.systemEfficiency || 0.8) * 100)}%.
بيانات التواصل: واتساب ${s.contact?.whatsapp}، هاتف ${s.contact?.phone}، العنوان ${s.contact?.address} ${s.contact?.city}.
قواعد:
- الأسعار تقريبية دائماً، وأكد أن السعر النهائي يحدده الكشف الفني.
- عندما يكون الزبون جاهزاً، اقترح عليه الضغط على زر "اطلب الآن" في الموقع أو التواصل عبر الواتساب.
- لا تخترع عروضاً أو خصومات غير مذكورة.
${s.ai?.extraInstructions || ''}`;
}

r.post(
  '/chat',
  chatLimiter,
  ah(async (req, res) => {
    const settings = await getSettings();
    if (!config.gemini.apiKey || !settings.ai?.enabled) {
      return res.status(503).json({ error: 'المستشار الذكي غير متاح حالياً، يمكنك التواصل معنا عبر الواتساب' });
    }
    const { messages } = chatSchema.parse(req.body);
    aiClient ||= new GoogleGenAI({ apiKey: config.gemini.apiKey });
    let response;
    try {
      response = await aiClient.models.generateContent({
        model: config.gemini.model,
        contents: messages.map((m) => ({ role: m.role, parts: [{ text: m.text }] })),
        config: { systemInstruction: await buildSystemPrompt(), maxOutputTokens: 1024 },
      });
    } catch (err) {
      console.error('[chat] Gemini error:', err?.message || err);
      return res.status(502).json({ error: 'تعذر الاتصال بالمستشار الذكي حالياً، حاول بعد قليل' });
    }
    res.json({ text: response.text || 'عذراً، لم أستطع فهم ذلك. هل يمكنك إعادة الصياغة؟' });
  })
);

export default r;

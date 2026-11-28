import { Router } from 'express';
import { z } from 'zod';
import { requireAuth, requireRole, imageUpload, fileUrl } from '../../middleware/index.js';
import { ah, escapeRegex, normalizePhone, stripMeta, toCsv } from '../../utils/helpers.js';
import { getSettings } from '../../models/Settings.js';
import { User, ROLES } from '../../models/User.js';
import { Order, ORDER_STATUSES } from '../../models/Order.js';
import { Service, Project, Product, Package, Faq, Testimonial, Warranty } from '../../models/Content.js';
import ordersRouter from './orders.js';

const r = Router();
r.use(requireAuth);

r.use('/orders', ordersRouter);

/* ------------------------------------------------------------------ */
/* Generic CRUD for site content                                       */
/* ------------------------------------------------------------------ */
function crud(Model, { sort = { order: 1, createdAt: -1 }, searchFields = [] } = {}) {
  const c = Router();
  c.get(
    '/',
    ah(async (req, res) => {
      const filter = {};
      if (req.query.q && searchFields.length) {
        const rx = new RegExp(escapeRegex(String(req.query.q).slice(0, 60)), 'i');
        filter.$or = searchFields.map((f) => ({ [f]: rx }));
      }
      res.json(await Model.find(filter).sort(sort).limit(2000));
    })
  );
  c.post(
    '/',
    ah(async (req, res) => res.status(201).json(await Model.create(stripMeta(req.body))))
  );
  c.put(
    '/:id',
    ah(async (req, res) => {
      const doc = await Model.findByIdAndUpdate(req.params.id, stripMeta(req.body), {
        new: true,
        runValidators: true,
      });
      if (!doc) return res.status(404).json({ error: 'العنصر غير موجود' });
      res.json(doc);
    })
  );
  c.delete(
    '/:id',
    ah(async (req, res) => {
      const doc = await Model.findByIdAndDelete(req.params.id);
      if (!doc) return res.status(404).json({ error: 'العنصر غير موجود' });
      res.json({ ok: true });
    })
  );
  c.post(
    '/reorder',
    ah(async (req, res) => {
      const { ids } = z.object({ ids: z.array(z.string()).max(2000) }).parse(req.body);
      await Model.bulkWrite(ids.map((id, i) => ({ updateOne: { filter: { _id: id }, update: { $set: { order: i } } } })));
      res.json({ ok: true });
    })
  );
  return c;
}

const adminOnly = requireRole('admin');
const staff = requireRole('admin', 'sales');

r.use('/services', adminOnly, crud(Service));
r.use('/projects', adminOnly, crud(Project));
r.use('/products', adminOnly, crud(Product));
r.use('/packages', adminOnly, crud(Package));
r.use('/faqs', adminOnly, crud(Faq));
r.use('/testimonials', adminOnly, crud(Testimonial));
r.use(
  '/warranties',
  staff,
  crud(Warranty, { sort: { createdAt: -1 }, searchFields: ['serialNumber', 'customerName', 'phone', 'orderNumber'] })
);

/* ------------------------------------------------------------------ */
/* Upload                                                              */
/* ------------------------------------------------------------------ */
r.post('/upload', staff, imageUpload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'لم يتم اختيار ملف' });
  res.status(201).json({ url: fileUrl(req.file) });
});

/* ------------------------------------------------------------------ */
/* Settings                                                            */
/* ------------------------------------------------------------------ */
r.get('/settings', ah(async (_req, res) => res.json(await getSettings())));

r.put(
  '/settings',
  adminOnly,
  ah(async (req, res) => {
    const body = stripMeta(req.body);
    if (body.contact?.whatsapp !== undefined) body.contact.whatsapp = normalizePhone(body.contact.whatsapp);
    const s = await getSettings();
    // merge section-by-section so a partial update doesn't wipe other sections
    const allowed = new Set(Object.keys(s.schema.paths).map((p) => p.split('.')[0]));
    for (const [key, value] of Object.entries(body)) {
      if (!allowed.has(key)) continue;
      if (value && typeof value === 'object' && !Array.isArray(value)) {
        for (const [sub, v] of Object.entries(value)) s.set(`${key}.${sub}`, v);
      } else {
        s.set(key, value);
      }
    }
    await s.save();
    res.json(s);
  })
);

/* ------------------------------------------------------------------ */
/* Users (staff accounts)                                              */
/* ------------------------------------------------------------------ */
const userSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().toLowerCase().email().max(120),
  phone: z.string().trim().max(25).optional().default(''),
  role: z.enum(ROLES),
  active: z.boolean().optional().default(true),
  password: z.string().min(8, 'كلمة المرور 8 أحرف على الأقل').max(200).optional(),
});

r.get(
  '/users',
  ah(async (req, res) => {
    // everyone can list staff (needed to assign technicians); only admins see all fields
    const users = await User.find(req.user.role === 'admin' ? {} : { active: true }).sort({ createdAt: 1 });
    res.json(req.user.role === 'admin' ? users : users.map((u) => ({ _id: u._id, name: u.name, role: u.role })));
  })
);

r.post(
  '/users',
  adminOnly,
  ah(async (req, res) => {
    const data = userSchema.parse(req.body);
    if (!data.password) return res.status(400).json({ error: 'كلمة المرور مطلوبة' });
    const user = new User({ ...data, password: undefined });
    await user.setPassword(data.password);
    await user.save();
    res.status(201).json(user);
  })
);

r.put(
  '/users/:id',
  adminOnly,
  ah(async (req, res) => {
    const data = userSchema.partial().parse(req.body);
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ error: 'المستخدم غير موجود' });
    const isSelf = String(user._id) === String(req.user._id);
    if (isSelf && (data.role && data.role !== 'admin' || data.active === false)) {
      return res.status(400).json({ error: 'لا يمكنك إزالة صلاحية المدير أو تعطيل حسابك' });
    }
    const { password, ...rest } = data;
    Object.assign(user, rest);
    if (password) await user.setPassword(password);
    await user.save();
    res.json(user);
  })
);

r.delete(
  '/users/:id',
  adminOnly,
  ah(async (req, res) => {
    if (String(req.params.id) === String(req.user._id)) {
      return res.status(400).json({ error: 'لا يمكنك حذف حسابك' });
    }
    await User.findByIdAndDelete(req.params.id);
    await Order.updateMany({ assignedTo: req.params.id }, { $set: { assignedTo: null } });
    res.json({ ok: true });
  })
);

/* ------------------------------------------------------------------ */
/* Dashboard statistics                                                */
/* ------------------------------------------------------------------ */
r.get(
  '/stats',
  ah(async (req, res) => {
    const scope = req.user.role === 'technician' ? { assignedTo: req.user._id } : {};
    const now = new Date();
    const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const start30 = new Date(startToday);
    start30.setDate(start30.getDate() - 29);

    const group = (field) =>
      Order.aggregate([{ $match: scope }, { $group: { _id: `$${field}`, count: { $sum: 1 } } }, { $sort: { count: -1 } }]);

    const [total, today, month, byStatus, byService, byGovernorate, bySource, daily, recent, upcoming, revenue] =
      await Promise.all([
        Order.countDocuments(scope),
        Order.countDocuments({ ...scope, createdAt: { $gte: startToday } }),
        Order.countDocuments({ ...scope, createdAt: { $gte: startMonth } }),
        group('status'),
        group('serviceType'),
        group('customer.governorate'),
        group('source'),
        Order.aggregate([
          { $match: { ...scope, createdAt: { $gte: start30 } } },
          {
            $group: {
              _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: 'Asia/Damascus' } },
              count: { $sum: 1 },
            },
          },
          { $sort: { _id: 1 } },
        ]),
        Order.find(scope).sort({ createdAt: -1 }).limit(8).select('number customer status serviceType createdAt'),
        Order.find({ ...scope, scheduledAt: { $gte: startToday }, status: { $nin: ['completed', 'cancelled'] } })
          .sort({ scheduledAt: 1 })
          .limit(8)
          .select('number customer status scheduledAt'),
        Order.aggregate([
          { $match: { ...scope, status: 'completed', quoteAmountUsd: { $gt: 0 } } },
          { $group: { _id: null, sum: { $sum: '$quoteAmountUsd' } } },
        ]),
      ]);

    const statusCounts = Object.fromEntries(ORDER_STATUSES.map((s) => [s, 0]));
    byStatus.forEach((x) => (statusCounts[x._id] = x.count));
    const closed = statusCounts.completed + statusCounts.cancelled;

    // fill missing days with zeros
    const dailyMap = Object.fromEntries(daily.map((d) => [d._id, d.count]));
    const days = [];
    for (let i = 0; i < 30; i++) {
      const d = new Date(start30);
      d.setDate(d.getDate() + i);
      const key = d.toLocaleDateString('en-CA', { timeZone: 'Asia/Damascus' });
      days.push({ date: key, count: dailyMap[key] || 0 });
    }

    res.json({
      total,
      today,
      month,
      open: total - closed,
      completionRate: closed ? Math.round((statusCounts.completed / closed) * 100) : 0,
      completedRevenueUsd: revenue[0]?.sum || 0,
      statusCounts,
      byService,
      byGovernorate: byGovernorate.map((g) => ({ _id: g._id || 'غير محدد', count: g.count })),
      bySource,
      daily: days,
      recent,
      upcoming,
    });
  })
);

/* ------------------------------------------------------------------ */
/* Customers (derived from orders, grouped by phone)                   */
/* ------------------------------------------------------------------ */
function customersPipeline(q) {
  const match = {};
  if (q) {
    const rx = new RegExp(escapeRegex(String(q).slice(0, 60)), 'i');
    match.$or = [{ 'customer.name': rx }, { 'customer.phone': rx }, { 'customer.governorate': rx }];
  }
  return [
    { $match: match },
    { $sort: { createdAt: -1 } },
    {
      $group: {
        _id: '$customer.phone',
        name: { $first: '$customer.name' },
        governorate: { $first: '$customer.governorate' },
        city: { $first: '$customer.city' },
        orders: { $sum: 1 },
        completed: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } },
        lastOrderAt: { $first: '$createdAt' },
        lastOrderNumber: { $first: '$number' },
        lastOrderId: { $first: '$_id' },
      },
    },
    { $sort: { lastOrderAt: -1 } },
  ];
}

r.get(
  '/customers',
  staff,
  ah(async (req, res) => res.json(await Order.aggregate([...customersPipeline(req.query.q), { $limit: 1000 }])))
);

r.get(
  '/customers/export.csv',
  staff,
  ah(async (req, res) => {
    const rows = await Order.aggregate(customersPipeline(req.query.q));
    const csv = toCsv(
      ['الاسم', 'الهاتف', 'المحافظة', 'المدينة', 'عدد الطلبات', 'طلبات مكتملة', 'آخر طلب', 'تاريخ آخر طلب'],
      rows.map((c) => [c.name, c._id, c.governorate, c.city, c.orders, c.completed, c.lastOrderNumber, new Date(c.lastOrderAt).toISOString().slice(0, 10)])
    );
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="customers-${Date.now()}.csv"`);
    res.send(csv);
  })
);

export default r;

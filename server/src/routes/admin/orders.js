import { Router } from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';
import { Order, ORDER_STATUSES, SERVICE_TYPES, nextOrderNumber } from '../../models/Order.js';
import { User } from '../../models/User.js';
import { ah, escapeRegex, normalizePhone, toCsv } from '../../utils/helpers.js';
import { requireRole } from '../../middleware/index.js';
import { orderInputSchema } from '../public.js';

const r = Router();

export const STATUS_LABELS = {
  new: 'جديد',
  contacted: 'تم التواصل',
  site_visit: 'كشف ميداني',
  quoted: 'تم إرسال عرض سعر',
  installing: 'قيد التركيب',
  completed: 'مكتمل',
  cancelled: 'ملغي',
};
export const SERVICE_LABELS = {
  home: 'منزلي',
  commercial: 'تجاري / صناعي',
  agricultural: 'زراعي / آبار',
  maintenance: 'صيانة',
  other: 'أخرى',
};

/** Technicians only see orders assigned to them. */
function scope(req) {
  return req.user.role === 'technician' ? { assignedTo: req.user._id } : {};
}

function buildFilter(req) {
  const { status, serviceType, governorate, source, q, from, to, assignedTo } = req.query;
  const filter = { ...scope(req) };
  if (status && ORDER_STATUSES.includes(status)) filter.status = status;
  if (serviceType && SERVICE_TYPES.includes(serviceType)) filter.serviceType = serviceType;
  if (source) filter.source = String(source);
  if (governorate) filter['customer.governorate'] = String(governorate);
  if (assignedTo && req.user.role !== 'technician') {
    filter.assignedTo = assignedTo === 'none' ? null : assignedTo;
  }
  if (from || to) {
    filter.createdAt = {};
    if (from) filter.createdAt.$gte = new Date(String(from));
    if (to) {
      const end = new Date(String(to));
      end.setHours(23, 59, 59, 999);
      filter.createdAt.$lte = end;
    }
  }
  if (q) {
    const term = String(q).trim().slice(0, 60);
    const rx = new RegExp(escapeRegex(term), 'i');
    const digits = normalizePhone(term);
    filter.$or = [{ number: rx }, { 'customer.name': rx }, { 'customer.city': rx }, { message: rx }];
    if (digits.length >= 4) filter.$or.push({ 'customer.phone': new RegExp(escapeRegex(digits.slice(-9))) });
  }
  return filter;
}

r.get(
  '/',
  ah(async (req, res) => {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(200, Math.max(1, parseInt(req.query.limit, 10) || 25));
    const filter = buildFilter(req);
    const [items, total] = await Promise.all([
      Order.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .select('-notes -statusHistory')
        .populate('assignedTo', 'name'),
      Order.countDocuments(filter),
    ]);
    res.json({ items, total, page, pages: Math.ceil(total / limit) || 1 });
  })
);

r.get(
  '/export.csv',
  requireRole('admin', 'sales'),
  ah(async (req, res) => {
    const orders = await Order.find(buildFilter(req)).sort({ createdAt: -1 }).limit(20000).populate('assignedTo', 'name').lean();
    const csv = toCsv(
      ['رقم الطلب', 'التاريخ', 'الاسم', 'الهاتف', 'المحافظة', 'المدينة', 'العنوان', 'نوع الخدمة', 'المصدر', 'الحالة', 'الفني', 'عرض السعر $', 'الرسالة'],
      orders.map((o) => [
        o.number,
        new Date(o.createdAt).toISOString().slice(0, 16).replace('T', ' '),
        o.customer?.name,
        o.customer?.phone,
        o.customer?.governorate,
        o.customer?.city,
        o.customer?.address,
        SERVICE_LABELS[o.serviceType] || o.serviceType,
        o.source,
        STATUS_LABELS[o.status] || o.status,
        o.assignedTo?.name || '',
        o.quoteAmountUsd ?? '',
        o.message,
      ])
    );
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="orders-${Date.now()}.csv"`);
    res.send(csv);
  })
);

r.get(
  '/:id',
  ah(async (req, res) => {
    const order = await Order.findOne({ _id: req.params.id, ...scope(req) })
      .populate('assignedTo', 'name phone role')
      .populate('notes.by', 'name')
      .populate('statusHistory.by', 'name');
    if (!order) return res.status(404).json({ error: 'الطلب غير موجود' });
    // other orders from the same customer
    const related = await Order.find({ 'customer.phone': order.customer.phone, _id: { $ne: order._id } })
      .sort({ createdAt: -1 })
      .limit(10)
      .select('number status serviceType createdAt');
    res.json({ order, related });
  })
);

/* manual order (e.g. received by phone call) */
r.post(
  '/',
  requireRole('admin', 'sales'),
  ah(async (req, res) => {
    const input = orderInputSchema.parse(req.body);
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
      source: 'manual',
      message: input.message,
      details: input.details,
      statusHistory: [{ status: 'new', note: 'طلب مضاف يدوياً', by: req.user._id }],
    });
    res.status(201).json(order);
  })
);

const patchSchema = z.object({
  status: z.enum(ORDER_STATUSES).optional(),
  statusNote: z.string().trim().max(500).optional(),
  assignedTo: z.string().nullable().optional(),
  quoteAmountUsd: z.coerce.number().min(0).max(1e8).nullable().optional(),
  scheduledAt: z.string().nullable().optional(),
  serviceType: z.enum(SERVICE_TYPES).optional(),
  customer: z
    .object({
      name: z.string().trim().min(2).max(80),
      phone: z.string().trim().max(25),
      governorate: z.string().trim().max(40),
      city: z.string().trim().max(80),
      address: z.string().trim().max(200),
    })
    .partial()
    .optional(),
});

r.patch(
  '/:id',
  ah(async (req, res) => {
    const order = await Order.findOne({ _id: req.params.id, ...scope(req) });
    if (!order) return res.status(404).json({ error: 'الطلب غير موجود' });
    const body = patchSchema.parse(req.body);
    const isTech = req.user.role === 'technician';

    if (body.status && body.status !== order.status) {
      order.status = body.status;
      order.statusHistory.push({ status: body.status, note: body.statusNote || '', by: req.user._id });
    }
    if (body.scheduledAt !== undefined) order.scheduledAt = body.scheduledAt ? new Date(body.scheduledAt) : undefined;

    if (!isTech) {
      if (body.assignedTo !== undefined) {
        if (body.assignedTo && !mongoose.isValidObjectId(body.assignedTo)) {
          return res.status(400).json({ error: 'مستخدم غير صالح' });
        }
        if (body.assignedTo && !(await User.exists({ _id: body.assignedTo }))) {
          return res.status(400).json({ error: 'المستخدم غير موجود' });
        }
        order.assignedTo = body.assignedTo || null;
      }
      if (body.quoteAmountUsd !== undefined) order.quoteAmountUsd = body.quoteAmountUsd ?? undefined;
      if (body.serviceType) order.serviceType = body.serviceType;
      if (body.customer) {
        const c = { ...body.customer };
        if (c.phone) c.phone = normalizePhone(c.phone);
        Object.assign(order.customer, c);
      }
    }
    await order.save();
    await order.populate([
      { path: 'assignedTo', select: 'name phone role' },
      { path: 'notes.by', select: 'name' },
      { path: 'statusHistory.by', select: 'name' },
    ]);
    res.json(order);
  })
);

r.post(
  '/:id/notes',
  ah(async (req, res) => {
    const { text } = z.object({ text: z.string().trim().min(1).max(2000) }).parse(req.body);
    const order = await Order.findOne({ _id: req.params.id, ...scope(req) });
    if (!order) return res.status(404).json({ error: 'الطلب غير موجود' });
    order.notes.push({ text, by: req.user._id });
    await order.save();
    await order.populate('notes.by', 'name');
    res.status(201).json(order.notes);
  })
);

r.delete(
  '/:id',
  requireRole('admin'),
  ah(async (req, res) => {
    const deleted = await Order.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'الطلب غير موجود' });
    res.json({ ok: true });
  })
);

export default r;

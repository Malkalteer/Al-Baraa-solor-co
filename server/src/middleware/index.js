import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import multer from 'multer';
import rateLimit from 'express-rate-limit';
import { config } from '../config.js';
import { User } from '../models/User.js';

/* ---------- Mongo operator injection guard ---------- */
function clean(obj) {
  if (!obj || typeof obj !== 'object') return obj;
  for (const key of Object.keys(obj)) {
    if (key.startsWith('$') || key.includes('.')) delete obj[key];
    else clean(obj[key]);
  }
  return obj;
}
export function sanitize(req, _res, next) {
  clean(req.body);
  clean(req.query);
  clean(req.params);
  next();
}

/* ---------- Auth ---------- */
export const COOKIE_NAME = 'albaraa_token';

export function signToken(user) {
  return jwt.sign({ sub: String(user._id), role: user.role }, config.jwtSecret, { expiresIn: config.jwtExpiresIn });
}

export function setAuthCookie(res, token) {
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'strict',
    secure: config.cookieSecure,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });
}

export async function requireAuth(req, res, next) {
  try {
    const token = req.cookies?.[COOKIE_NAME];
    if (!token) return res.status(401).json({ error: 'يرجى تسجيل الدخول' });
    const payload = jwt.verify(token, config.jwtSecret);
    const user = await User.findById(payload.sub);
    if (!user || !user.active) return res.status(401).json({ error: 'الحساب غير متاح' });
    req.user = user;
    next();
  } catch {
    res.status(401).json({ error: 'انتهت الجلسة، يرجى تسجيل الدخول مجدداً' });
  }
}

export const requireRole =
  (...roles) =>
  (req, res, next) =>
    roles.includes(req.user?.role) ? next() : res.status(403).json({ error: 'ليست لديك صلاحية لهذا الإجراء' });

/* ---------- Uploads ---------- */
fs.mkdirSync(config.uploadsDir, { recursive: true });

const ALLOWED = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/gif': '.gif' };

const storage = multer.diskStorage({
  destination: config.uploadsDir,
  filename: (_req, file, cb) => {
    const name = `${Date.now()}-${crypto.randomBytes(8).toString('hex')}${ALLOWED[file.mimetype]}`;
    cb(null, name);
  },
});

export const imageUpload = multer({
  storage,
  limits: { fileSize: 6 * 1024 * 1024, files: 5 },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED[file.mimetype]) cb(null, true);
    else cb(Object.assign(new Error('يسمح فقط بالصور (JPG, PNG, WEBP)'), { status: 400 }));
  },
});

export const fileUrl = (file) => `/uploads/${path.basename(file.filename)}`;

/* ---------- Rate limits ---------- */
const limiter = (windowMin, max, message) =>
  rateLimit({
    windowMs: windowMin * 60 * 1000,
    max,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { error: message },
  });

export const loginLimiter = limiter(15, 10, 'محاولات دخول كثيرة، حاول بعد 15 دقيقة');
export const orderLimiter = limiter(60, 10, 'تم إرسال طلبات كثيرة، يرجى المحاولة لاحقاً أو التواصل عبر الواتساب');
export const lookupLimiter = limiter(15, 40, 'محاولات كثيرة، حاول لاحقاً');
export const chatLimiter = limiter(10, 25, 'لقد أرسلت رسائل كثيرة، انتظر قليلاً ثم حاول مجدداً');

/* ---------- Errors ---------- */
export function notFound(_req, res) {
  res.status(404).json({ error: 'المسار غير موجود' });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, _req, res, _next) {
  if (err?.name === 'ZodError') {
    const first = err.issues?.[0];
    return res.status(400).json({ error: 'بيانات غير صالحة', field: first?.path?.join('.'), details: err.issues });
  }
  if (err?.name === 'CastError') return res.status(400).json({ error: 'معرّف غير صالح' });
  if (err?.name === 'ValidationError') return res.status(400).json({ error: 'بيانات غير صالحة', details: err.errors });
  if (err?.code === 11000) return res.status(409).json({ error: 'هذه القيمة مستخدمة مسبقاً', fields: err.keyValue });
  if (err instanceof multer.MulterError) {
    const msg = err.code === 'LIMIT_FILE_SIZE' ? 'حجم الصورة كبير (الحد 6 ميغا)' : 'خطأ في رفع الملفات';
    return res.status(400).json({ error: msg });
  }
  const status = err.status || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ error: status >= 500 ? 'حدث خطأ في الخادم' : err.message });
}

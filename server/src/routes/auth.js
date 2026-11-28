import { Router } from 'express';
import { z } from 'zod';
import { User } from '../models/User.js';
import { ah } from '../utils/helpers.js';
import { COOKIE_NAME, loginLimiter, requireAuth, setAuthCookie, signToken } from '../middleware/index.js';
import { config } from '../config.js';

const r = Router();

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(120),
  password: z.string().min(1).max(200),
});

r.post(
  '/login',
  loginLimiter,
  ah(async (req, res) => {
    const { email, password } = loginSchema.parse(req.body);
    const user = await User.findOne({ email }).select('+passwordHash');
    if (!user || !user.active || !(await user.checkPassword(password))) {
      return res.status(401).json({ error: 'البريد الإلكتروني أو كلمة المرور غير صحيحة' });
    }
    user.lastLoginAt = new Date();
    await user.save();
    setAuthCookie(res, signToken(user));
    res.json({ user: user.toJSON() });
  })
);

r.post('/logout', (_req, res) => {
  res.clearCookie(COOKIE_NAME, { path: '/', sameSite: 'strict', secure: config.cookieSecure, httpOnly: true });
  res.json({ ok: true });
});

r.get('/me', requireAuth, (req, res) => res.json({ user: req.user.toJSON() }));

const passwordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8, 'كلمة المرور يجب أن تكون 8 أحرف على الأقل').max(200),
});

r.post(
  '/password',
  requireAuth,
  ah(async (req, res) => {
    const { currentPassword, newPassword } = passwordSchema.parse(req.body);
    const user = await User.findById(req.user._id).select('+passwordHash');
    if (!(await user.checkPassword(currentPassword))) {
      return res.status(400).json({ error: 'كلمة المرور الحالية غير صحيحة' });
    }
    await user.setPassword(newPassword);
    await user.save();
    res.json({ ok: true });
  })
);

export default r;

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// نقرأ server/.env بمسار ثابت حتى يعمل مهما كان المجلد الذي شُغّل منه PM2
export const envFile = path.resolve(__dirname, '../.env');
const envExists = fs.existsSync(envFile);
if (envExists) dotenv.config({ path: envFile });

const env = process.env.NODE_ENV || 'development';
const isProd = env === 'production';

let jwtSecret = process.env.JWT_SECRET;
if (!jwtSecret || jwtSecret === 'change-this-to-a-long-random-string') {
  if (isProd) {
    console.error(
      envExists
        ? `[config] JWT_SECRET is missing or still the example value in ${envFile}.`
        : `[config] Settings file not found: ${envFile}`
    );
    console.error('[config] Fix: cd to the project folder and run:  bash deploy/setup-env.sh');
    process.exit(1);
  }
  jwtSecret = 'dev-only-insecure-secret';
  console.warn('[config] JWT_SECRET is not set - using an insecure development secret');
}

export const config = {
  env,
  isProd,
  // منفذ خاص بالبراء حتى لا يتعارض مع مشاريع أخرى على نفس السيرفر
  port: Number(process.env.PORT) || 5055,
  // 127.0.0.1 = لا يمكن الوصول للتطبيق إلا عبر Nginx (أكثر أماناً)
  host: process.env.HOST || '127.0.0.1',
  mongoUri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/albaraa',
  jwtSecret,
  jwtExpiresIn: '7d',
  cookieSecure: isProd && process.env.COOKIE_SECURE !== 'false',
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  admin: {
    name: process.env.ADMIN_NAME || 'مدير الموقع',
    email: (process.env.ADMIN_EMAIL || '').toLowerCase().trim(),
    password: process.env.ADMIN_PASSWORD || '',
  },
  gemini: {
    apiKey: process.env.GEMINI_API_KEY || '',
    model: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
  },
  // الصور المرفوعة: مجلد خاص على السيرفر (مثل /var/lib/albaraa/uploads) أو server/uploads افتراضياً
  uploadsDir: path.resolve(process.env.UPLOADS_DIR || path.join(__dirname, '../uploads')),
  clientDist: path.resolve(__dirname, '../../client/dist'),
};

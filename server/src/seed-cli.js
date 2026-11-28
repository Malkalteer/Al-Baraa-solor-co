// npm run seed  -> يضيف المحتوى الافتراضي للأقسام الفارغة فقط (لا يحذف أي بيانات)
import mongoose from 'mongoose';
import { config } from './config.js';
import { ensureInitialData } from './seed.js';

await mongoose.connect(config.mongoUri);
await ensureInitialData({ force: true });
await mongoose.disconnect();
console.log('done');

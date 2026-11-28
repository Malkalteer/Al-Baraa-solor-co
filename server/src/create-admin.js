// npm run create-admin -- email@example.com "StrongPassword" "الاسم"
// ينشئ مديراً جديداً أو يعيد تعيين كلمة مرور مستخدم موجود (مفيد عند نسيان كلمة المرور)
import mongoose from 'mongoose';
import { config } from './config.js';
import { User } from './models/User.js';

const [email, password, name = 'مدير الموقع'] = process.argv.slice(2);
if (!email || !password || password.length < 8) {
  console.error('Usage: npm run create-admin -- <email> <password (8+ chars)> [name]');
  process.exit(1);
}

await mongoose.connect(config.mongoUri);
let user = await User.findOne({ email: email.toLowerCase() });
if (!user) user = new User({ email, name, role: 'admin' });
user.role = 'admin';
user.active = true;
await user.setPassword(password);
await user.save();
console.log(`Admin ready: ${user.email}`);
await mongoose.disconnect();

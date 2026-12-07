// ===== المدخلات =====
const name = "خالد";
const heightM = 1.75;   // الطول بالمتر
const weightKg = 72;    // الوزن بالكيلو
const birthYear = 2003;

// ===== الحسابات =====
const currentYear = new Date().getFullYear();
const age = currentYear - birthYear;
const bmi = weightKg / (heightM * heightM);
const daysLived = age * 365;

// ===== التقرير =====
console.log(`
===== تقرير ${name} =====
العمر: ${age} سنة
مؤشر كتلة الجسم BMI: ${bmi.toFixed(1)}
عدد الأيام التي عشتها تقريبًا: ${daysLived} يومًا
`);

// ===== التحدي الإضافي (أزل التعليق لتجربته) =====
// const userName = prompt("ما اسمك؟");
// const userWeight = Number(prompt("كم وزنك؟"));
// console.log(`${userName}، وزنك ${userWeight} كغ`);

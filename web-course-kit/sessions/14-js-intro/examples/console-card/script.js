// بيانات لا تتغير ← const
const name = "سارة أحمد";
const city = "حمص";
const birthYear = 2004;

// قيمة محسوبة
const currentYear = new Date().getFullYear();
const age = currentYear - birthYear;

// قيمة ستتغير ← let
let studyHours = 3;
studyHours += 2;

// قالب نصي متعدد الأسطر
const card = `
╔══════════════════════╗
  الاسم: ${name}
  المدينة: ${city}
  العمر: ${age} سنة
  ساعات الدراسة يوميًا: ${studyHours}
╚══════════════════════╝`;
console.log(card);

console.log(typeof name);        // string
console.log(typeof age);         // number
console.log(typeof studyHours);  // number
console.log(typeof true);        // boolean

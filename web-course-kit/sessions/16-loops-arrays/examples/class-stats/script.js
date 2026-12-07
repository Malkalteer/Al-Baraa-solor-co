const scores = [78, 92, 45, 66, 88, 39, 95, 71, 58, 83];

// 1) طباعة كل درجة مع رقمها
for (let i = 0; i < scores.length; i++) {
  console.log(`الطالب ${i + 1}: ${scores[i]}`);
}

// 2) المعدل (نمط المجمِّع)
let total = 0;
for (const s of scores) {
  total += s;
}
const avg = total / scores.length;

// 3) الأعلى والأقل
let max = scores[0];
let min = scores[0];
for (const s of scores) {
  if (s > max) max = s;
  if (s < min) min = s;
}

// 4) العدّ
let passed = 0;
for (const s of scores) {
  if (s >= 50) passed++;
}
const failed = scores.length - passed;

// 5) مصفوفة الممتازين
const excellent = [];
for (const s of scores) {
  if (s >= 90) excellent.push(s);
}

// 6) التقرير
console.log(`
===== تقرير الصف =====
عدد الطلاب: ${scores.length}
المعدل: ${avg.toFixed(1)}
أعلى درجة: ${max} | أقل درجة: ${min}
الناجحون: ${passed} | الراسبون: ${failed}
الدرجات الممتازة: ${excellent.join(" - ")}
`);

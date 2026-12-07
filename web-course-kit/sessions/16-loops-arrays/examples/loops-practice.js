// تمارين إضافية للطلاب الأسرع — الحلول في الأسفل

// 1) اطبع الأرقام الزوجية من 2 إلى 20
// 2) احسب مجموع الأرقام من 1 إلى 100
// 3) اطبع جدول الضرب من 1 إلى 5 (حلقتان متداخلتان)
// 4) اعكس مصفوفة دون استخدام reverse()
// 5) عُدّ عدد مرات ظهور الحرف "ا" في جملة

// ========== الحلول ==========
for (let i = 2; i <= 20; i += 2) console.log(i);

let sum = 0;
for (let i = 1; i <= 100; i++) sum += i;
console.log("المجموع:", sum); // 5050

for (let i = 1; i <= 5; i++) {
  let row = "";
  for (let j = 1; j <= 5; j++) row += `${i * j}\t`;
  console.log(row);
}

const arr = [1, 2, 3, 4, 5];
const reversed = [];
for (let i = arr.length - 1; i >= 0; i--) reversed.push(arr[i]);
console.log(reversed);

const sentence = "البرمجة ممتعة جدا";
let count = 0;
for (const ch of sentence) if (ch === "ا") count++;
console.log("عدد الألفات:", count);

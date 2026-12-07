const studentName = prompt("اسم الطالب:");
const s1 = Number(prompt("درجة HTML:"));
const s2 = Number(prompt("درجة CSS:"));
const s3 = Number(prompt("درجة JavaScript:"));

// التحقق: هل كل القيم أرقام بين 0 و 100؟
const valid = (n) => !isNaN(n) && n >= 0 && n <= 100;

if (!studentName || !valid(s1) || !valid(s2) || !valid(s3)) {
  alert("خطأ: تأكد من كتابة الاسم، وأن كل درجة رقم بين 0 و 100");
} else {
  const avg = (s1 + s2 + s3) / 3;
  let grade;

  if (avg >= 90) {
    grade = "ممتاز";
  } else if (avg >= 80) {
    grade = "جيد جدًا";
  } else if (avg >= 65) {
    grade = "جيد";
  } else if (avg >= 50) {
    grade = "مقبول";
  } else {
    grade = "راسب";
  }

  const status = avg >= 50 ? "ناجح ✅" : "راسب ❌";
  alert(`الطالب: ${studentName}\nالمعدل: ${avg.toFixed(1)}\nالتقدير: ${grade}\nالحالة: ${status}`);
}

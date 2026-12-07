// حالات الاختبار: 6 * 7 ← 42 | 10 / 0 ← خطأ | 5 % 2 ← عملية غير معروفة | abc + 1 ← خطأ
const a = Number(prompt("الرقم الأول:"));
const op = prompt("العملية (+ - * /):");
const b = Number(prompt("الرقم الثاني:"));

if (isNaN(a) || isNaN(b)) {
  alert("يجب إدخال أرقام فقط");
} else {
  let result;
  switch (op) {
    case "+": result = a + b; break;
    case "-": result = a - b; break;
    case "*": result = a * b; break;
    case "/":
      result = b === 0 ? "لا يمكن القسمة على صفر" : a / b;
      break;
    default:
      result = "عملية غير معروفة";
  }
  alert(`النتيجة: ${result}`);
}

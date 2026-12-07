// حالات الاختبار: 8 ← زوجي | 7 ← فردي | abc ← ليس رقمًا | (فارغ) ← ليس رقمًا
const input = prompt("اكتب رقمًا:");
const n = Number(input);

if (input === null || input.trim() === "" || isNaN(n)) {
  alert("هذا ليس رقمًا");
} else if (n % 2 === 0) {
  alert(`${n} رقم زوجي`);
} else {
  alert(`${n} رقم فردي`);
}

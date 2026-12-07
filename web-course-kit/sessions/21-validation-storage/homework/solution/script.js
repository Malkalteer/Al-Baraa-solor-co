// ===== البيانات والتخزين =====
const KEY = "expenses";
let expenses = JSON.parse(localStorage.getItem(KEY)) || [];
const save = () => localStorage.setItem(KEY, JSON.stringify(expenses));

// ===== العناصر =====
const form = document.querySelector("#expense-form");
const desc = document.querySelector("#desc");
const amount = document.querySelector("#amount");
const category = document.querySelector("#category");
const date = document.querySelector("#date");
const rows = document.querySelector("#rows");

// ===== التحقق =====
function setError(input, msg) {
  const field = input.closest(".field");
  field.classList.toggle("error", Boolean(msg));
  field.querySelector(".msg").textContent = msg;
  return !msg;
}
const checkDesc = () => setError(desc, desc.value.trim().length < 3 ? "3 أحرف على الأقل" : "");
const checkAmount = () => setError(amount, !(Number(amount.value) > 0) ? "أدخل مبلغًا أكبر من صفر" : "");
const checkCategory = () => setError(category, category.value === "" ? "اختر الفئة" : "");
const checkDate = () => setError(date, date.value === "" ? "اختر التاريخ" : "");

desc.addEventListener("input", checkDesc);
amount.addEventListener("input", checkAmount);
category.addEventListener("change", checkCategory);
date.addEventListener("change", checkDate);

// ===== الرسم =====
// الوصف كتبه المستخدم: نهرّب الرموز الخاصة قبل وضعه في innerHTML (حماية من XSS)
const escapeHTML = (str) =>
  str.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

function render() {
  rows.innerHTML = expenses
    .map(
      (x) => `
      <tr data-id="${x.id}">
        <td>${escapeHTML(x.desc)}</td><td>${x.category}</td><td>${x.date}</td><td>${x.amount.toFixed(2)}</td>
        <td><button class="del">حذف</button></td>
      </tr>`
    )
    .join("");

  const total = expenses.reduce((s, x) => s + x.amount, 0);
  document.querySelector("#total").textContent = total.toFixed(2);

  const byCat = {};
  expenses.forEach((x) => (byCat[x.category] = (byCat[x.category] || 0) + x.amount));
  document.querySelector("#by-category").innerHTML = Object.entries(byCat)
    .map(([cat, sum]) => `<span>${cat}: ${sum.toFixed(2)}</span>`)
    .join("");
  save();
}

// ===== الأحداث =====
form.addEventListener("submit", (e) => {
  e.preventDefault();
  if (![checkDesc(), checkAmount(), checkCategory(), checkDate()].every(Boolean)) return;
  expenses.push({
    id: Date.now(),
    desc: desc.value.trim(),
    amount: Number(amount.value),   // الحقل يعيد نصًا: نحوّله لرقم
    category: category.value,
    date: date.value,
  });
  form.reset();
  render();
});

rows.addEventListener("click", (e) => {
  if (!e.target.classList.contains("del")) return;
  const id = Number(e.target.closest("tr").dataset.id);
  expenses = expenses.filter((x) => x.id !== id);
  render();
});

render();

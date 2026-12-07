// ===== 1) قائمة المشتريات بالدوال =====
const items = ["أرز", "سكر", "زيت", "شاي"];
const prices = [120, 60, 150, 90];

function getTotal(priceList) {
  let total = 0;
  for (const p of priceList) total += p;
  return total > 500 ? total * 0.9 : total;
}

function printInvoice(names, priceList) {
  for (let i = 0; i < names.length; i++) {
    console.log(`${i + 1}) ${names[i]} — ${priceList[i]}`);
  }
  console.log(`المجموع: ${getTotal(priceList)}`);
}

function findProduct(name) {
  const i = items.indexOf(name);
  return i === -1 ? null : prices[i];
}

printInvoice(items, prices);
console.log("سعر الشاي:", findProduct("شاي"));

// ===== 2) التقدير =====
function getGrade(score) {
  if (score >= 90) return "ممتاز";
  if (score >= 80) return "جيد جدًا";
  if (score >= 65) return "جيد";
  if (score >= 50) return "مقبول";
  return "راسب";
}
for (const s of [95, 82, 70, 51, 30]) console.log(s, getGrade(s));

// ===== 3) التحقق من البريد =====
function isValidEmail(email) {
  const at = email.indexOf("@");
  return at > 0 && email.indexOf(".", at) > at + 1;
}
console.log(isValidEmail("ali@mail.com"), isValidEmail("ali.mail"), isValidEmail("@x.com"));

// ===== 4) رقم عشوائي =====
const randomBetween = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
console.log(randomBetween(1, 6));

// ===== 5) لعبة خمّن الرقم: انظر examples/guess-game.js =====

// حالات الاختبار: 4 ← مجانًا | 12 ← 5$ | 30 ← 10$ | 65 ← 7$
const PRICE = 10;
const age = Number(prompt("كم عمرك؟"));
let price;

if (isNaN(age) || age < 0) {
  alert("عمر غير صحيح");
} else {
  if (age < 6) {
    price = 0;
  } else if (age < 18) {
    price = PRICE / 2;
  } else if (age >= 60) {
    price = PRICE * 0.7;
  } else {
    price = PRICE;
  }
  alert(price === 0 ? "الدخول مجاني 🎉" : `سعر تذكرتك: ${price}$`);
}

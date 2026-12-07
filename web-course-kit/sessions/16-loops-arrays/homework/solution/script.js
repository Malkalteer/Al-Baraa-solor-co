const items = ["أرز", "سكر", "زيت", "شاي", "حليب", "جبنة"];
const prices = [120, 60, 150, 90, 45, 200];

function printInvoiceLoop() {
  let total = 0;
  console.log("===== الفاتورة =====");
  for (let i = 0; i < items.length; i++) {
    console.log(`${i + 1}) ${items[i]} — ${prices[i]}`);
    total += prices[i];
  }
  if (total > 500) {
    const discount = total * 0.1;
    console.log(`المجموع قبل الخصم: ${total}`);
    total -= discount;
    console.log(`خصم 10%: -${discount}`);
  }
  console.log(`المجموع النهائي: ${total}`);
}

printInvoiceLoop();

// الأرخص والأغلى
let minI = 0, maxI = 0;
for (let i = 1; i < prices.length; i++) {
  if (prices[i] < prices[minI]) minI = i;
  if (prices[i] > prices[maxI]) maxI = i;
}
console.log(`الأرخص: ${items[minI]} (${prices[minI]}) | الأغلى: ${items[maxI]} (${prices[maxI]})`);

// إضافة وحذف (من المصفوفتين بنفس الفهرس)
items.push("قهوة");
prices.push(250);
const removeIndex = items.indexOf("زيت");
items.splice(removeIndex, 1);
prices.splice(removeIndex, 1);
printInvoiceLoop();

// البحث
const query = prompt("ابحث عن منتج:");
const index = items.indexOf(query);
if (index !== -1) {
  alert(`${query} موجود وسعره ${prices[index]}`);
} else {
  alert(`${query} غير موجود`);
}

// تحدٍّ: مثلث النجوم
for (let i = 1; i <= 5; i++) {
  let row = "";
  for (let j = 0; j < i; j++) row += "*";
  console.log(row);
}

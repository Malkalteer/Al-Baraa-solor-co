// 1) forEach: طباعة الاسم والسعر
products.forEach((p) => console.log(`${p.name}: ${p.price}$`));

// 2) map: الأسماء (بالإنجليزية تتحول لأحرف كبيرة، والعربية تبقى كما هي)
const names = products.map((p) => p.name.toUpperCase());
console.log(names);

// 3) filter: متوفر وأقل من 100
const cheapAvailable = products.filter((p) => p.inStock && p.price < 100);
console.log("متوفر وأقل من 100:", cheapAvailable);

// 4) find: بحث بالرقم
const product = products.find((p) => p.id === 6);
console.log("المنتج رقم 6:", product.name);

// 5) reduce: قيمة المخزون المتوفر
const stockValue = products
  .filter((p) => p.inStock)
  .reduce((sum, p) => sum + p.price, 0);
console.log("قيمة المخزون:", stockValue);

// 6) إعادة حل نشاط الجلسة 16 بالدوال الحديثة
const scores = [78, 92, 45, 66, 88, 39, 95, 71, 58, 83];
const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
const passed = scores.filter((s) => s >= 50).length;
const excellent = scores.filter((s) => s >= 90);
console.log(`المعدل ${avg.toFixed(1)} | الناجحون ${passed} | الممتازون ${excellent}`);
console.log(`الأعلى ${Math.max(...scores)} | الأقل ${Math.min(...scores)}`);

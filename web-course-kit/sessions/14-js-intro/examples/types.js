// انسخ الأسطر إلى Console واحدًا تلو الآخر وتوقع النتيجة قبل الضغط على Enter

console.log(typeof "مرحبا");   // "string"
console.log(typeof 42);        // "number"
console.log(typeof 3.14);      // "number"
console.log(typeof false);     // "boolean"
let x;
console.log(typeof x);         // "undefined"
console.log(typeof null);      // "object" ← خطأ تاريخي مشهور في اللغة!

// مفاجآت الدمج
console.log("5" + 5);          // "55"  الجمع مع نص = دمج
console.log("5" - 2);          // 3     الطرح يحوّل النص لرقم
console.log("5" * "2");        // 10

// التحويل الصريح
console.log(Number("42"));     // 42
console.log(Number("abc"));    // NaN (ليس رقمًا)
console.log(String(99));       // "99"
console.log(parseInt("12px")); // 12

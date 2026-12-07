// توقع ترتيب الطباعة قبل التشغيل!
console.log("1) طلب القهوة");
setTimeout(() => console.log("3) القهوة جاهزة ☕"), 2000);
console.log("2) أقرأ الأخبار أثناء الانتظار");

// حتى مع 0 ملي ثانية: يُنفّذ بعد انتهاء الكود الحالي
setTimeout(() => console.log("C) setTimeout 0"), 0);
console.log("A) قبل");
console.log("B) بعد");
// الناتج: A ثم B ثم C

// دالة تنتظر (Promise) لاستخدامها مع await
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function countdown() {
  for (let i = 3; i > 0; i--) {
    console.log(i);
    await wait(1000);
  }
  console.log("انطلق! 🚀");
}
countdown();

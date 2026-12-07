// ===== الدوال =====
function isEven(n) {
  return n % 2 === 0;
}

const calcTax = (price, rate = 0.15) => price + price * rate;

const toCelsius = (f) => ((f - 32) * 5) / 9;

function sumArray(arr) {
  let total = 0;
  for (const n of arr) total += n;
  return total;
}

function maxOf(arr) {
  let max = arr[0];
  for (const n of arr) {
    if (n > max) max = n;
  }
  return max;
}

const formatPrice = (n) => `${n.toLocaleString("en-US")} ل.س`;

// ===== الاختبارات: 3 لكل دالة =====
console.log(isEven(4), isEven(7), isEven(0));          // true false true
console.log(calcTax(100), calcTax(200, 0.1), calcTax(0)); // 115 220 0
console.log(toCelsius(32), toCelsius(212), toCelsius(98.6).toFixed(1)); // 0 100 37.0
console.log(sumArray([1, 2, 3]), sumArray([]), sumArray([-5, 5])); // 6 0 0
console.log(maxOf([3, 9, 2]), maxOf([-1, -7]), maxOf([5]));        // 9 -1 5
console.log(formatPrice(1250), formatPrice(1000000), formatPrice(99)); // 1,250 ل.س ...

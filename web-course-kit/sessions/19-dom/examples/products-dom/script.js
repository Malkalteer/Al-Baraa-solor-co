// 1) اختيار العناصر
const grid = document.querySelector("#grid");
const countEl = document.querySelector("#count");
const title = document.querySelector("#page-title");

// 2) دالة الرسم: بيانات ← HTML
function renderProducts(list) {
  grid.innerHTML = list
    .map(
      (p) => `
      <article class="card ${p.inStock ? "" : "out-of-stock"}">
        <img src="${p.image}" alt="${p.name}">
        <div class="body">
          <h3>${p.name}</h3>
          <span class="category">${p.category}</span>
          <p class="price">${p.price}$</p>
        </div>
      </article>`
    )
    .join("");
  countEl.textContent = `عدد المنتجات: ${list.length}`;
}

// 3) عرض كل المنتجات
renderProducts(products);

// 4) جرّب: عرض المنتجات الأرخص من 100 فقط
// renderProducts(products.filter((p) => p.price < 100));

// 5) تغيير التنسيق بإضافة صنف (والتنسيق في CSS)
title.classList.add("highlight");

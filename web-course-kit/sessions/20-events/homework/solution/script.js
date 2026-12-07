// ===== العناصر =====
const booksEl = document.querySelector("#books");
const searchEl = document.querySelector("#search");
const authorEl = document.querySelector("#author-filter");

// ===== التصفية الحالية =====
function getVisibleBooks() {
  const q = searchEl.value.trim().toLowerCase();
  const author = authorEl.value;
  return books.filter(
    (b) => b.title.toLowerCase().includes(q) && (author === "" || b.author === author)
  );
}

// ===== الرسم =====
function render() {
  const list = getVisibleBooks();
  booksEl.innerHTML = list.length
    ? list
        .map(
          (b) => `
        <article class="book ${b.available ? "" : "borrowed"}">
          <h3>${b.title}</h3>
          <p>${b.author} · ${b.year}</p>
          <p>${b.available ? "متاح ✅" : "مستعار ⛔"}</p>
          <button data-id="${b.id}">${b.available ? "استعارة" : "إرجاع"}</button>
        </article>`
        )
        .join("")
    : '<p class="empty">لا توجد نتائج</p>';

  const available = books.filter((b) => b.available).length;
  document.querySelector("#s-total").textContent = books.length;
  document.querySelector("#s-available").textContent = available;
  document.querySelector("#s-borrowed").textContent = books.length - available;
}

// قائمة المؤلفين بلا تكرار
[...new Set(books.map((b) => b.author))].forEach((name) => {
  const opt = document.createElement("option");
  opt.value = name;
  opt.textContent = name;
  authorEl.append(opt);
});

// ===== الأحداث =====
searchEl.addEventListener("input", render);
authorEl.addEventListener("change", render);

// تفويض: زر الاستعارة/الإرجاع
booksEl.addEventListener("click", (e) => {
  if (e.target.tagName !== "BUTTON") return;
  const book = books.find((b) => b.id === Number(e.target.dataset.id));
  book.available = !book.available;
  render();
});

document.querySelector("#theme-btn").addEventListener("click", () => {
  document.body.classList.toggle("dark");
});

render();

/* ===== قائمة الجوال لصفحة المقهى (الجزء الأخير من الواجب) =====
   HTML:  <button class="menu-toggle" aria-expanded="false">☰</button>
   CSS:   .links { display: none; }  .links.open { display: flex; }
          @media (min-width: 768px) { .menu-toggle { display: none; } .links { display: flex; } }
   JS:
   const toggle = document.querySelector(".menu-toggle");
   const links = document.querySelector(".links");
   toggle.addEventListener("click", () => {
     const open = links.classList.toggle("open");
     toggle.setAttribute("aria-expanded", open);
   });
*/

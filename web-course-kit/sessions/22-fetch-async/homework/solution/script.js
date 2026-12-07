const URL = "https://restcountries.com/v3.1/all?fields=name,flags,capital,population,region,cca3";

const grid = document.querySelector("#grid");
const statusEl = document.querySelector("#status");
const searchEl = document.querySelector("#search");
const regionEl = document.querySelector("#region");
const onlyFavEl = document.querySelector("#only-fav");

let countries = [];
let favorites = JSON.parse(localStorage.getItem("favorites")) || [];

// ===== الجلب =====
async function loadCountries() {
  statusEl.textContent = "جارٍ التحميل...";
  try {
    const res = await fetch(URL);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    countries = data.sort((a, b) => a.name.common.localeCompare(b.name.common));
    render();
  } catch (err) {
    console.error(err);
    statusEl.textContent = "تعذّر تحميل الدول. تحقق من الاتصال بالإنترنت.";
  }
}

// ===== التصفية =====
function getVisible() {
  const q = searchEl.value.trim().toLowerCase();
  return countries.filter(
    (c) =>
      c.name.common.toLowerCase().includes(q) &&
      (regionEl.value === "" || c.region === regionEl.value) &&
      (!onlyFavEl.checked || favorites.includes(c.cca3))
  );
}

// ===== الرسم =====
function render() {
  const list = getVisible();
  statusEl.textContent = list.length ? `${list.length} دولة` : "لا توجد نتائج";
  grid.innerHTML = list
    .map(
      (c) => `
      <article class="card">
        <button class="fav" data-code="${c.cca3}" aria-label="مفضلة">${favorites.includes(c.cca3) ? "❤️" : "🤍"}</button>
        <img src="${c.flags.png}" alt="${c.flags.alt || "علم " + c.name.common}" loading="lazy">
        <div class="body">
          <h3>${c.name.common}</h3>
          <p>Capital: ${c.capital?.[0] ?? "—"}</p>
          <p>Population: ${c.population.toLocaleString("en-US")}</p>
          <p>Region: ${c.region}</p>
        </div>
      </article>`
    )
    .join("");
}

// ===== الأحداث =====
searchEl.addEventListener("input", render);
regionEl.addEventListener("change", render);
onlyFavEl.addEventListener("change", render);

grid.addEventListener("click", (e) => {
  const btn = e.target.closest(".fav");
  if (!btn) return;
  const code = btn.dataset.code;
  favorites = favorites.includes(code) ? favorites.filter((x) => x !== code) : [...favorites, code];
  localStorage.setItem("favorites", JSON.stringify(favorites));
  render();
});

if (localStorage.getItem("theme") === "dark") document.body.classList.add("dark");
document.querySelector("#theme-btn").addEventListener("click", () => {
  const dark = document.body.classList.toggle("dark");
  localStorage.setItem("theme", dark ? "dark" : "light");
});

loadCountries();

const API = "https://jsonplaceholder.typicode.com";

const usersEl = document.querySelector("#users");
const statusEl = document.querySelector("#status");
const searchEl = document.querySelector("#search");

let users = []; // نحمّل مرة واحدة ثم نصفّي محليًا

function setStatus(text, isError = false) {
  statusEl.textContent = text;
  statusEl.classList.toggle("error", isError);
}

// ===== الجلب =====
async function loadUsers() {
  setStatus("جارٍ التحميل...");
  try {
    const res = await fetch(`${API}/users`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    users = await res.json();
    render(users);
    setStatus("");
  } catch (err) {
    console.error(err);
    setStatus("تعذّر تحميل البيانات، تحقق من الاتصال وحاول مرة أخرى", true);
  }
}

// ===== الرسم =====
function render(list) {
  if (list.length === 0) {
    usersEl.innerHTML = "<p>لا توجد نتائج</p>";
    return;
  }
  usersEl.innerHTML = list
    .map(
      (u) => `
      <article class="card" data-id="${u.id}">
        <h3>${u.name}</h3>
        <p>✉ ${u.email}</p>
        <small>📍 ${u.address.city} · 🏢 ${u.company.name}</small>
        <button class="posts-btn">منشوراته</button>
        <ol class="posts"></ol>
      </article>`
    )
    .join("");
}

// ===== البحث (على البيانات المحمّلة) =====
searchEl.addEventListener("input", () => {
  const q = searchEl.value.trim().toLowerCase();
  render(users.filter((u) => u.name.toLowerCase().includes(q)));
});

// ===== منشورات المستخدم (تفويض أحداث) =====
usersEl.addEventListener("click", async (e) => {
  if (!e.target.classList.contains("posts-btn")) return;
  const card = e.target.closest(".card");
  const list = card.querySelector(".posts");
  e.target.textContent = "جارٍ التحميل...";
  try {
    const res = await fetch(`${API}/posts?userId=${card.dataset.id}`);
    const posts = await res.json();
    list.innerHTML = posts.slice(0, 5).map((p) => `<li>${p.title}</li>`).join("");
    e.target.remove();
  } catch {
    e.target.textContent = "فشل التحميل، أعد المحاولة";
  }
});

loadUsers();

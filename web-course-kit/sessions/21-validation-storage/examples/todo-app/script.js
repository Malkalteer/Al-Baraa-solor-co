// ===== 1) البيانات + التخزين المحلي (إضافة الجلسة 21) =====
function loadTasks() {
  const data = localStorage.getItem("tasks");
  return data ? JSON.parse(data) : [];
}
function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}
let tasks = loadTasks();

// ===== 2) العناصر =====
const form = document.querySelector("#todo-form");
const input = document.querySelector("#todo-input");
const list = document.querySelector("#todo-list");
const remaining = document.querySelector("#remaining");
const clearBtn = document.querySelector("#clear-done");

// ===== 3) الرسم =====
function render() {
  if (tasks.length === 0) {
    list.innerHTML = '<li class="empty">لا توجد مهام بعد 🎉</li>';
  } else {
    list.innerHTML = tasks
      .map(
        (t) => `
        <li data-id="${t.id}" class="${t.done ? "done" : ""}">
          <span class="text"></span>
          <button class="del" aria-label="حذف">✕</button>
        </li>`
      )
      .join("");
    // نضع النص بـ textContent لأنه مدخل من المستخدم (أمان)
    list.querySelectorAll(".text").forEach((span, i) => (span.textContent = tasks[i].text));
  }
  const left = tasks.filter((t) => !t.done).length;
  remaining.textContent = `${left} مهام متبقية`;
  saveTasks(); // نحفظ بعد كل رسم = بعد كل تغيير
}

// ===== 4) الأحداث =====
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (text === "") return;
  tasks.push({ id: Date.now(), text, done: false });
  input.value = "";
  render();
});

// تفويض الأحداث: مستمع واحد على القائمة
list.addEventListener("click", (e) => {
  const li = e.target.closest("li[data-id]");
  if (!li) return;
  const id = Number(li.dataset.id);

  if (e.target.classList.contains("del")) {
    tasks = tasks.filter((t) => t.id !== id);
  } else if (e.target.classList.contains("text")) {
    const task = tasks.find((t) => t.id === id);
    task.done = !task.done;
  }
  render();
});

clearBtn.addEventListener("click", () => {
  tasks = tasks.filter((t) => !t.done);
  render();
});

render();

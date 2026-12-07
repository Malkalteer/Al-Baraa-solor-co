// ===== أدوات عرض الخطأ =====
function showError(input, message) {
  const field = input.closest(".field");
  field.classList.add("error");
  field.classList.remove("success");
  field.querySelector(".msg").textContent = message;
  return false;
}
function showSuccess(input) {
  const field = input.closest(".field");
  field.classList.remove("error");
  field.classList.add("success");
  field.querySelector(".msg").textContent = "";
  return true;
}

// ===== دوال التحقق =====
const form = document.querySelector("#register");
const nameInput = form.querySelector("#name");
const emailInput = form.querySelector("#email");
const phoneInput = form.querySelector("#phone");
const passInput = form.querySelector("#password");
const confirmInput = form.querySelector("#confirm");

const emailRe = /^\S+@\S+\.\S+$/;
const phoneRe = /^09\d{8}$/;
const strongPass = /^(?=.*\d)(?=.*[A-Za-z]).{8,}$/;

function validateName() {
  const v = nameInput.value.trim();
  if (v.length < 3) return showError(nameInput, "الاسم مطلوب (3 أحرف على الأقل)");
  return showSuccess(nameInput);
}
function validateEmail() {
  if (!emailRe.test(emailInput.value.trim())) return showError(emailInput, "أدخل بريدًا صحيحًا مثل name@mail.com");
  return showSuccess(emailInput);
}
function validatePhone() {
  if (!phoneRe.test(phoneInput.value.trim())) return showError(phoneInput, "الرقم يجب أن يبدأ بـ 09 ويتكون من 10 أرقام");
  return showSuccess(phoneInput);
}
function validatePassword() {
  if (!strongPass.test(passInput.value)) return showError(passInput, "8 أحرف على الأقل، وتحتوي حرفًا ورقمًا");
  return showSuccess(passInput);
}
function validateConfirm() {
  if (confirmInput.value === "" || confirmInput.value !== passInput.value) return showError(confirmInput, "كلمتا المرور غير متطابقتين");
  return showSuccess(confirmInput);
}

// تحقق فوري أثناء الكتابة
nameInput.addEventListener("input", validateName);
emailInput.addEventListener("input", validateEmail);
phoneInput.addEventListener("input", validatePhone);
passInput.addEventListener("input", validatePassword);
confirmInput.addEventListener("input", validateConfirm);

// ===== الإرسال =====
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const ok = [validateName(), validateEmail(), validatePhone(), validatePassword(), validateConfirm()].every(Boolean);
  if (!ok) return;

  // لا نحفظ كلمة المرور أبدًا في localStorage
  const user = { name: nameInput.value.trim(), email: emailInput.value.trim(), phone: phoneInput.value.trim() };
  localStorage.setItem("user", JSON.stringify(user));
  form.reset();
  form.querySelectorAll(".field").forEach((f) => f.classList.remove("success"));
  showWelcome();
});

// ===== الترحيب بالمستخدم المحفوظ =====
function showWelcome() {
  const data = localStorage.getItem("user");
  if (!data) return;
  const user = JSON.parse(data);
  const box = document.querySelector("#welcome");
  box.textContent = `أهلًا ${user.name} 👋 تم حفظ حسابك (${user.email})`;
  box.hidden = false;
}
showWelcome();

// ===== تذكر الوضع الليلي =====
if (localStorage.getItem("theme") === "dark") document.body.classList.add("dark");
document.querySelector("#theme-btn").addEventListener("click", () => {
  const isDark = document.body.classList.toggle("dark");
  localStorage.setItem("theme", isDark ? "dark" : "light");
});

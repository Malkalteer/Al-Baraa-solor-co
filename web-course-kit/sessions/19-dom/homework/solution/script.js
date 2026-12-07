const booksEl = document.querySelector("#books");
const authorsEl = document.querySelector("#authors");

function renderBooks(list) {
  booksEl.innerHTML = list
    .map(
      (b) => `
      <article class="book ${b.available ? "" : "borrowed"}">
        ${b.available ? "" : '<span class="badge">مستعار</span>'}
        <h3>${b.title}</h3>
        <p>${b.author} · ${b.year}</p>
        <p>${b.pages} صفحة</p>
      </article>`
    )
    .join("");
}

function renderStats() {
  const available = books.filter((b) => b.available).length;
  document.querySelector("#s-total").textContent = books.length;
  document.querySelector("#s-available").textContent = available;
  document.querySelector("#s-borrowed").textContent = books.length - available;
}

function renderAuthors() {
  const authors = [...new Set(books.map((b) => b.author))]; // بلا تكرار
  authorsEl.innerHTML = "";
  authors.forEach((name) => {
    const li = document.createElement("li");
    li.textContent = name;
    authorsEl.append(li);
  });
}

renderBooks(books);
renderStats();
renderAuthors();

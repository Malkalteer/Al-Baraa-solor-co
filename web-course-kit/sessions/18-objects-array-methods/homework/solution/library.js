const books = [
  { id: 1,  title: "الخيميائي",            author: "باولو كويلو",       year: 1988, pages: 208, available: true },
  { id: 2,  title: "مئة عام من العزلة",     author: "غابرييل ماركيز",    year: 1967, pages: 417, available: false },
  { id: 3,  title: "موسم الهجرة إلى الشمال", author: "الطيب صالح",       year: 1966, pages: 169, available: true },
  { id: 4,  title: "الأمير الصغير",         author: "أنطوان دو سانت",    year: 1943, pages: 96,  available: true },
  { id: 5,  title: "1984",                  author: "جورج أورويل",       year: 1949, pages: 328, available: false },
  { id: 6,  title: "مزرعة الحيوان",         author: "جورج أورويل",       year: 1945, pages: 112, available: true },
  { id: 7,  title: "رجال في الشمس",         author: "غسان كنفاني",       year: 1963, pages: 112, available: true },
  { id: 8,  title: "العادات الذرية",        author: "جيمس كلير",         year: 2018, pages: 320, available: true },
  { id: 9,  title: "ساق البامبو",           author: "سعود السنعوسي",     year: 2012, pages: 396, available: false },
  { id: 10, title: "عائد إلى حيفا",         author: "غسان كنفاني",       year: 1969, pages: 88,  available: true },
];

const getAvailable = () => books.filter((b) => b.available);

const findByAuthor = (name) => books.filter((b) => b.author.includes(name));

const totalPages = () => books.reduce((sum, b) => sum + b.pages, 0);

function borrowBook(id) {
  const book = books.find((b) => b.id === id);
  if (!book) return "الكتاب غير موجود";
  if (!book.available) return `«${book.title}» مستعار حاليًا`;
  book.available = false;
  return `تمت استعارة «${book.title}»`;
}

function addBook(book) {
  const id = Math.max(...books.map((b) => b.id)) + 1;
  books.push({ id, available: true, ...book });
  return id;
}

// نسخة مرتبة دون تعديل الأصل
const sortByYear = () => [...books].sort((a, b) => a.year - b.year);

// تحدٍّ إضافي
function stats() {
  const sorted = sortByYear();
  const availableCount = getAvailable().length;
  return {
    total: books.length,
    available: availableCount,
    borrowed: books.length - availableCount,
    oldest: sorted[0].title,
    newest: sorted[sorted.length - 1].title,
  };
}

// ===== تجربة =====
console.log("المتاح:", getAvailable().map((b) => b.title));
console.log("كتب كنفاني:", findByAuthor("كنفاني").map((b) => b.title));
console.log("مجموع الصفحات:", totalPages());
console.log(borrowBook(1));
console.log(borrowBook(1));
console.log(borrowBook(99));
addBook({ title: "أرض زيكولا", author: "عمرو عبد الحميد", year: 2010, pages: 400 });
console.log("حسب السنة:", sortByYear().map((b) => `${b.year} ${b.title}`));
console.log(stats());

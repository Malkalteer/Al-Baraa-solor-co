// مولّد الحقيبة التعليمية: يبني عرض PowerPoint وملفات الخطة والواجب لكل جلسة
// الاستخدام:  node build.js            (كل الجلسات)
//             node build.js 1 5 12     (جلسات محددة)
const fs = require("fs");
const path = require("path");
const pptxgen = require("pptxgenjs");
const React = require("react");
const ReactDOMServer = require("react-dom/server");
const sharp = require("sharp");
const fa = require("react-icons/fa");
const { applyTheme } = require("./apply_theme.js");
const { COURSE, MODULES, THEME, HEX } = require("./theme.js");

const KIT = path.resolve(__dirname, "..");
const SESSIONS = [
  ...require("./content/m1-html.js"),
  ...require("./content/m2-css.js"),
  ...require("./content/m3-js.js"),
  ...require("./content/m4-project.js"),
];

const W = 13.333, M = 0.6, CW = W - 2 * M; // عرض الشريحة والهوامش
const TOP = 1.55, BOTTOM = 6.75;
const pad = (n) => String(n).padStart(2, "0");

// ---------- الأيقونات ----------
const iconCache = {};
async function icon(name, hex) {
  const key = name + hex;
  if (iconCache[key]) return iconCache[key];
  const Comp = fa[name];
  if (!Comp) throw new Error("Unknown icon " + name);
  const svg = ReactDOMServer.renderToStaticMarkup(React.createElement(Comp, { color: "#" + hex, size: 256 }));
  const buf = await sharp(Buffer.from(svg)).resize(256, 256).png().toBuffer();
  return (iconCache[key] = "image/png;base64," + buf.toString("base64"));
}

// ---------- النص العربي: **غامق** و `كود` ----------
function runs(str, base) {
  const out = [];
  const re = /(\*\*[^*]+\*\*|`[^`]+`)/g;
  let last = 0, m;
  const push = (text, extra) => text && out.push({ text, options: { fontFace: THEME.bodyFontFace, ...base, ...extra } });
  while ((m = re.exec(str))) {
    push(str.slice(last, m.index), {});
    const t = m[0];
    if (t.startsWith("**")) push(t.slice(2, -2), { bold: true });
    else push("\u200E" + t.slice(1, -1) + "\u200E", { fontFace: "Courier New", color: base.codeColor, bold: true });
    last = m.index + t.length;
  }
  push(str.slice(last), {});
  out.forEach((r) => delete r.options.codeColor);
  return out;
}

// قائمة نقطية (أو مرقمة) من اليمين إلى اليسار
function bulletRuns(items, C, opts = {}) {
  const res = [];
  items.forEach((it, i) => {
    const base = {
      rtlMode: true, align: "right", lang: "ar-SA", fontSize: opts.fontSize || 18,
      color: opts.color || C.text1, codeColor: opts.codeColor || C.accent5,
    };
    const r = runs(it, base);
    r.forEach((x) => {
      x.options.bullet = opts.numbered ? { type: "number", style: "arabicPeriod" } : { indent: 18 };
      x.options.paraSpaceAfter = opts.space ?? 10;
    });
    r[r.length - 1].options.breakLine = i < items.length - 1;
    res.push(...r);
  });
  return res;
}

// ---------- تلوين الكود ----------
const COL = { plain: "E6E8F2", comment: "8B90B0", str: "A6E3A1", tag: "FAB387", kw: "CBA6F7", num: "F9E2AF", prop: "89B4FA", attr: "94E2D5" };
function highlight(line, lang) {
  const re = new RegExp(
    [
      "(\\/\\/.*$|\\/\\*.*?\\*\\/|<!--.*?-->)",
      "(\"(?:[^\"\\\\]|\\\\.)*\"|'(?:[^'\\\\]|\\\\.)*'|`(?:[^`\\\\]|\\\\.)*`)",
      "(<\\/?[a-zA-Z][\\w-]*|\\/?>|<!DOCTYPE)",
      "\\b(const|let|var|function|return|if|else|for|while|do|of|in|new|class|async|await|try|catch|finally|switch|case|break|continue|default|true|false|null|undefined|typeof|this)\\b",
      "(#[0-9a-fA-F]{3,8}\\b|\\b\\d+(?:\\.\\d+)?(?:px|rem|em|%|vh|vw|fr|ms|s|deg)?\\b)",
      lang === "css" ? "([\\w-]+)(?=\\s*:(?!:))" : "(\\$\\$never\\$\\$)",
      lang === "html" ? "([\\w-]+)(?==)" : "(\\$\\$never2\\$\\$)",
    ].join("|"),
    "g"
  );
  const out = [];
  let last = 0, m;
  while ((m = re.exec(line))) {
    if (m[0] === "") { re.lastIndex++; continue; }
    if (m.index > last) out.push([line.slice(last, m.index), COL.plain]);
    const kind = m[1] ? "comment" : m[2] ? "str" : m[3] ? "tag" : m[4] ? "kw" : m[5] ? "num" : m[6] ? "prop" : "attr";
    out.push([m[0], COL[kind]]);
    last = m.index + m[0].length;
  }
  if (last < line.length) out.push([line.slice(last), COL.plain]);
  if (!out.length) out.push([" ", COL.plain]);
  return out;
}

// الارتفاع الذي يحتاجه الكود داخل نافذة بعرض w وارتفاع أقصى h
function codeNeed(code, w, h) {
  const lines = code.replace(/\n$/, "").split("\n");
  const maxLen = Math.max(...lines.map((l) => l.length), 20);
  let fs = Math.min(15, Math.floor(((w - 0.4) * 72) / (0.61 * maxLen)), Math.floor(((h - 0.65) * 72) / (1.22 * lines.length)));
  fs = Math.max(fs, 10);
  return 0.75 + (lines.length * fs * 1.25) / 72;
}
const textNeed = (items, w, fs) => items.reduce((a, t) => a + (Math.ceil((t.length * 0.45 * fs) / 72 / w) * fs * 1.3) / 72 + 0.12, 0);
// نافذة كود: x,y,w,h
function codeBox(slide, C, code, { x, y, w, h, file, lang }) {
  slide.addShape("roundRect", { x, y, w, h, rectRadius: 0.12, fill: { color: C.accent6 }, line: { type: "none" }, objectName: "code-window" });
  [0, 1, 2].forEach((i) =>
    slide.addShape("ellipse", { x: x + 0.22 + i * 0.22, y: y + 0.18, w: 0.13, h: 0.13, fill: { color: ["FF5F57", "FEBC2E", "28C840"][i] }, line: { type: "none" } })
  );
  if (file)
    slide.addText(file, { x: x + 0.95, y: y + 0.06, w: w - 1.2, h: 0.36, fontFace: "Courier New", fontSize: 11, color: COL.comment, align: "left", valign: "middle", margin: 0, isTextBox: true });
  const lines = code.replace(/\n$/, "").split("\n");
  const maxLen = Math.max(...lines.map((l) => l.length), 20);
  const innerW = w - 0.4, innerH = h - 0.65;
  let fs = Math.min(15, Math.floor((innerW * 72) / (0.61 * maxLen)), Math.floor((innerH * 72) / (1.22 * lines.length)));
  fs = Math.max(fs, 10);
  const textRuns = [];
  lines.forEach((ln, i) => {
    const toks = highlight(ln, lang);
    toks.forEach(([t, c], j) =>
      textRuns.push({ text: t, options: { color: c, breakLine: j === toks.length - 1 && i < lines.length - 1 } })
    );
  });
  slide.addText(textRuns, {
    x: x + 0.2, y: y + 0.5, w: innerW, h: innerH, fontFace: "Courier New", fontSize: fs, align: "left", valign: "top",
    margin: 0, lineSpacingMultiple: 1.05, lang: "en-US", isTextBox: true, objectName: "code",
  });
}
const langOf = (file = "") => (file.endsWith(".css") ? "css" : file.endsWith(".js") ? "js" : "html");

// ---------- بناء عرض جلسة ----------
async function buildDeck(s) {
  const mod = MODULES[s.module];
  const pres = new pptxgen();
  pres.layout = "LAYOUT_WIDE";
  pres.rtlMode = true;
  pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
  pres.title = `الجلسة ${s.n}: ${s.title}`;
  pres.author = COURSE.author;
  pres.subject = COURSE.name;
  const C = pres.SchemeColor;
  const ACC = C[mod.accent];
  const ON_ACC = mod.onAccentScheme === "text1" ? C.text1 : C.background1;
  const accHex = THEME.colors[mod.accent];

  pres.defineSlideMaster({
    title: "COVER",
    background: { color: THEME.colors.dk1 },
    objects: [
      { placeholder: { options: { name: "kicker", type: "body", x: 4.4, y: 1.55, w: 8.33, h: 0.5, fontSize: 18, color: C.background2, align: "right", valign: "middle", margin: 0 }, text: "" } },
      { placeholder: { options: { name: "title", type: "title", x: 4.4, y: 2.15, w: 8.33, h: 2.3, fontSize: 44, bold: true, color: C.background1, align: "right", valign: "top", margin: 0 }, text: "" } },
      { placeholder: { options: { name: "sub", type: "body", x: 4.4, y: 4.6, w: 8.33, h: 1.1, fontSize: 20, color: C.background2, align: "right", valign: "top", margin: 0 }, text: "" } },
      { text: { text: COURSE.name, options: { x: 4.4, y: 6.7, w: 8.33, h: 0.4, fontSize: 12, color: C.background2, align: "right", margin: 0, rtlMode: true } } },
    ],
  });
  pres.defineSlideMaster({
    title: "CONTENT",
    background: { color: THEME.colors.lt1 },
    margin: [0.5, 0.6, 0.7, 0.6],
    slideNumber: { x: 0.6, y: 6.98, w: 0.6, h: 0.3, fontSize: 11, color: THEME.colors.dk2, align: "left" },
    objects: [
      { placeholder: { options: { name: "title", type: "title", x: M, y: 0.42, w: CW, h: 0.9, fontSize: 34, bold: true, color: C.text1, align: "right", valign: "middle", margin: 0 }, text: "" } },
      { text: { text: `${COURSE.short}  |  الجلسة ${pad(s.n)}`, options: { x: 6.0, y: 6.98, w: 6.73, h: 0.3, fontSize: 11, color: C.text2, align: "right", margin: 0, rtlMode: true } } },
    ],
  });

  const T = (slide, title) => slide.addText(title.replace(/`/g, ""), { placeholder: "title", rtlMode: true, lang: "ar-SA" });
  const content = (sec) => pres.addSlide({ masterName: "CONTENT", sectionTitle: sec });
  const circleIcon = async (slide, name, x, y, d, fill, iconHex) => {
    slide.addShape("ellipse", { x, y, w: d, h: d, fill: { color: fill }, line: { type: "none" }, objectName: "icon-circle" });
    slide.addImage({ data: await icon(name, iconHex), x: x + d * 0.24, y: y + d * 0.24, w: d * 0.52, h: d * 0.52, altText: "" });
  };
  const onAccHex = mod.onAccentScheme === "text1" ? THEME.colors.dk1 : "FFFFFF";

  // 1) الغلاف
  pres.addSection({ title: "البداية" });
  let sl = pres.addSlide({ masterName: "COVER", sectionTitle: "البداية" });
  sl.addText(`الجلسة ${pad(s.n)}  ·  ${mod.name}`, { placeholder: "kicker", rtlMode: true });
  sl.addText(s.title, { placeholder: "title", rtlMode: true });
  sl.addText(s.subtitle, { placeholder: "sub", rtlMode: true });
  sl.addShape("ellipse", { x: 0.9, y: 2.0, w: 2.9, h: 2.9, fill: { color: ACC }, line: { type: "none" }, objectName: "module-badge" });
  sl.addImage({ data: await icon(mod.icon, onAccHex), x: 1.6, y: 2.7, w: 1.5, h: 1.5, altText: mod.name });
  sl.addText(`ساعتان · ${s.agenda.length} محاور`, { x: 0.9, y: 5.15, w: 2.9, h: 0.4, fontSize: 14, color: C.background2, align: "center", margin: 0, rtlMode: true, isTextBox: true });
  sl.addNotes(`افتتاح الجلسة ${s.n}. رحّب بالطلاب، وذكّرهم بما تعلموه في الجلسة السابقة، ثم اعرض عنوان اليوم: ${s.title}.`);

  // 2) الأهداف
  sl = content("البداية");
  T(sl, "أهداف الجلسة");
  sl.addText("في نهاية هذه الجلسة سيكون الطالب قادرًا على:", { x: M, y: 1.35, w: CW, h: 0.45, fontSize: 18, color: C.text2, align: "right", margin: 0, rtlMode: true, isTextBox: true });
  {
    const g = s.goals, two = g.length > 3;
    const colW = two ? (CW - 0.4) / 2 : CW;
    const rowH = 1.05;
    for (let i = 0; i < g.length; i++) {
      const col = two ? i % 2 : 0, row = two ? Math.floor(i / 2) : i;
      const xR = W - M - col * (colW + 0.4); // الحافة اليمنى للعمود
      const y = 2.1 + row * (rowH + 0.25);
      sl.addShape("roundRect", { x: xR - colW, y, w: colW, h: rowH, rectRadius: 0.1, fill: { color: C.background2 }, line: { type: "none" }, objectName: `goal-${i + 1}` });
      await circleIcon(sl, "FaCheck", xR - 0.85, y + 0.2, 0.65, ACC, onAccHex);
      sl.addText(runs(g[i], { rtlMode: true, align: "right", fontSize: 18, color: C.text1, codeColor: C.accent5 }), { x: xR - colW + 0.25, y: y + 0.08, w: colW - 1.25, h: rowH - 0.16, valign: "middle", margin: 0, isTextBox: true });
    }
  }
  sl.addNotes("اقرأ الأهداف بصوت عالٍ واطلب من الطلاب أن يكتبوها. في نهاية الجلسة ارجع لهذه الشريحة وتحقق من كل هدف.");

  // 3) خطة الجلسة
  sl = content("البداية");
  T(sl, "خطة الجلسة");
  {
    sl.addShape("roundRect", { x: M, y: TOP, w: 3.4, h: 5.1, rectRadius: 0.15, fill: { color: C.text1 }, line: { type: "none" }, objectName: "duration-panel" });
    await circleIcon(sl, "FaRegClock", M + 1.15, TOP + 0.55, 1.1, ACC, onAccHex);
    const total = s.agenda.reduce((a, b) => a + b[0], 0);
    sl.addText(String(total), { x: M, y: TOP + 1.9, w: 3.4, h: 1.2, fontSize: 66, bold: true, color: C.background1, align: "center", margin: 0, isTextBox: true });
    sl.addText("دقيقة", { x: M, y: TOP + 3.1, w: 3.4, h: 0.5, fontSize: 20, color: C.background2, align: "center", margin: 0, rtlMode: true, isTextBox: true });
    const n = s.agenda.length, gap = 0.14, rowH = Math.min(0.72, (5.1 - gap * (n - 1)) / n);
    const x0 = M + 3.8, wR = W - M - x0;
    s.agenda.forEach(([min, txt], i) => {
      const y = TOP + i * (rowH + gap);
      sl.addShape("roundRect", { x: x0, y, w: wR, h: rowH, rectRadius: 0.08, fill: { color: C.background2 }, line: { type: "none" }, objectName: `agenda-${i + 1}` });
      sl.addShape("roundRect", { x: W - M - 1.35, y: y + 0.1, w: 1.2, h: rowH - 0.2, rectRadius: 0.08, fill: { color: ACC }, line: { type: "none" } });
      sl.addText(`${min} د`, { x: W - M - 1.35, y: y + 0.1, w: 1.2, h: rowH - 0.2, fontSize: 15, bold: true, color: ON_ACC, align: "center", valign: "middle", margin: 0, rtlMode: true, isTextBox: true });
      sl.addText(runs(txt, { rtlMode: true, align: "right", fontSize: 17, color: C.text1, codeColor: C.accent5 }), { x: x0 + 0.25, y, w: wR - 1.85, h: rowH, valign: "middle", margin: 0, isTextBox: true });
    });
  }
  sl.addNotes("التزم بالتوقيت قدر الإمكان. إذا تأخر الشرح، اختصر النشاط الثاني وحوّل جزءًا منه إلى الواجب.");

  // 4) شرائح المحتوى
  pres.addSection({ title: "المحتوى" });
  const ICONS = ["FaLightbulb", "FaCode", "FaCubes", "FaMagic", "FaLayerGroup", "FaBolt"];
  for (const d of s.slides) {
    const sec = "المحتوى";
    sl = content(sec);
    T(sl, d.title);
    if (d.t === "concept") {
      const hasSide = d.code || d.tip;
      const tx = hasSide ? M + 6.55 : M, tw = hasSide ? W - M - tx : CW;
      let ty = TOP;
      if (d.lead) {
        sl.addText(runs(d.lead, { rtlMode: true, align: "right", fontSize: 19, color: C.text2, codeColor: C.accent5 }), { x: tx, y: ty, w: tw, h: 0.85, valign: "top", margin: 0, isTextBox: true });
        ty += 0.95;
      }
      sl.addText(bulletRuns(d.bullets, C, { fontSize: d.fs || 18 }), { x: tx, y: ty, w: tw, h: BOTTOM - ty, valign: "top", margin: 0, isTextBox: true, objectName: "bullets" });
      if (d.code) codeBox(sl, C, d.code, { x: M, y: TOP, w: 6.2, h: d.codeH || Math.max(3.2, Math.min(BOTTOM - TOP, codeNeed(d.code, 6.2, BOTTOM - TOP))), file: d.file, lang: d.lang || langOf(d.file) });
      else if (d.tip) {
        sl.addShape("roundRect", { x: M, y: TOP, w: 6.2, h: 3.6, rectRadius: 0.15, fill: { color: C.background2 }, line: { type: "none" }, objectName: "tip" });
        await circleIcon(sl, d.tipIcon || "FaLightbulb", M + 6.2 - 1.15, TOP + 0.35, 0.8, ACC, onAccHex);
        sl.addText(d.tipTitle || "تلميح", { x: M + 0.35, y: TOP + 0.4, w: 4.5, h: 0.7, fontSize: 22, bold: true, color: C.text1, align: "right", valign: "middle", margin: 0, rtlMode: true, isTextBox: true });
        sl.addText(runs(d.tip, { rtlMode: true, align: "right", fontSize: 18, color: C.text1, codeColor: C.accent5 }), { x: M + 0.35, y: TOP + 1.35, w: 5.5, h: 2.05, valign: "top", margin: 0, isTextBox: true });
      }
    } else if (d.t === "code") {
      const hasSide = d.points && d.points.length;
      const cw = hasSide ? 7.6 : CW;
      const sw = W - M - (M + cw + 0.4);
      const bh = Math.min(BOTTOM - TOP, Math.max(3.4, codeNeed(d.code, cw, BOTTOM - TOP), hasSide ? 1.3 + textNeed(d.points, sw - 0.9, d.fs || 16) : 0));
      codeBox(sl, C, d.code, { x: M, y: TOP, w: cw, h: bh, file: d.file, lang: d.lang || langOf(d.file) });
      if (hasSide) {
        const x = M + cw + 0.4, w = W - M - x;
        sl.addShape("roundRect", { x, y: TOP, w, h: bh, rectRadius: 0.15, fill: { color: C.background2 }, line: { type: "none" }, objectName: "explain" });
        sl.addText(d.sideTitle || "لاحظ", { x: x + 0.3, y: TOP + 0.25, w: w - 0.6, h: 0.55, fontSize: 20, bold: true, color: C.text1, align: "right", margin: 0, rtlMode: true, isTextBox: true });
        sl.addText(bulletRuns(d.points, C, { fontSize: d.fs || 16, space: 8 }), { x: x + 0.3, y: TOP + 0.95, w: w - 0.6, h: bh - 1.15, valign: "top", margin: 0, isTextBox: true });
      }
    } else if (d.t === "cards") {
      const n = d.items.length;
      let y = TOP;
      if (d.lead) {
        sl.addText(runs(d.lead, { rtlMode: true, align: "right", fontSize: 19, color: C.text2, codeColor: C.accent5 }), { x: M, y, w: CW, h: 0.7, valign: "top", margin: 0, isTextBox: true });
        y += 0.85;
      }
      const grid = n === 4 && d.grid;
      const cols = grid ? 2 : n, rowsN = grid ? 2 : 1, gap = 0.35;
      const cw = (CW - gap * (cols - 1)) / cols;
      let ch = (BOTTOM - y - gap * (rowsN - 1)) / rowsN;
      const dfs = d.fs || (grid ? 17 : 18);
      const need = Math.max(...d.items.map(([, desc]) => {
        const lines = Math.ceil((desc.length * 0.42 * dfs) / 72 / (cw - 0.6)) + 0.5;
        return (grid ? 0.3 + 0.7 + 0.15 : 0.3 + 0.85 + 0.2 + 0.7) + (lines * dfs * 1.25) / 72 + 0.45;
      }));
      const minH = grid ? 1.9 : 2.8;
      if (need < ch) { const nh = Math.max(need, minH); y += ((ch - nh) * rowsN) / 2; ch = nh; }
      for (let i = 0; i < n; i++) {
        const [head, desc, ic] = d.items[i];
        const col = i % cols, row = Math.floor(i / cols);
        const x = W - M - (col + 1) * cw - col * gap;
        const yy = y + row * (ch + gap);
        sl.addShape("roundRect", { x, y: yy, w: cw, h: ch, rectRadius: 0.15, fill: { color: C.background2 }, line: { type: "none" }, objectName: `card-${i + 1}` });
        const d0 = grid ? 0.7 : 0.85;
        await circleIcon(sl, ic || ICONS[i % ICONS.length], x + cw - d0 - 0.3, yy + 0.3, d0, ACC, onAccHex);
        const hy = grid ? yy + 0.3 : yy + 0.3 + d0 + 0.2;
        const hw = grid ? cw - d0 - 0.85 : cw - 0.6;
        sl.addText(runs(head, { rtlMode: true, align: "right", fontSize: 20, bold: true, color: C.text1, codeColor: C.accent5 }), { x: x + 0.3, y: hy, w: hw, h: grid ? d0 : 0.6, valign: "middle", margin: 0, isTextBox: true });
        const dy = grid ? yy + 0.3 + d0 + 0.15 : hy + 0.7;
        sl.addText(runs(desc, { rtlMode: true, align: "right", fontSize: dfs, color: C.text1, codeColor: C.accent5 }), { x: x + 0.3, y: dy, w: cw - 0.6, h: yy + ch - dy - 0.25, valign: "top", margin: 0, isTextBox: true });
      }
    } else if (d.t === "compare") {
      const gap = 0.4, cw = (CW - gap) / 2;
      [d.right, d.left].forEach((side, i) => {
        const x = i === 0 ? W - M - cw : M;
        sl.addShape("roundRect", { x, y: TOP, w: cw, h: BOTTOM - TOP, rectRadius: 0.15, fill: { color: C.background2 }, line: { type: "none" }, objectName: `side-${i + 1}` });
        const chipFill = i === 0 ? ACC : C.text1, chipText = i === 0 ? ON_ACC : C.background1;
        sl.addShape("roundRect", { x: x + cw - 0.3 - 3.6, y: TOP + 0.3, w: 3.6, h: 0.6, rectRadius: 0.1, fill: { color: chipFill }, line: { type: "none" } });
        sl.addText(runs(side.head, { rtlMode: true, align: "center", fontSize: 18, bold: true, color: chipText, codeColor: chipText }), { x: x + cw - 0.3 - 3.6, y: TOP + 0.3, w: 3.6, h: 0.6, valign: "middle", margin: 0, isTextBox: true });
        let y = TOP + 1.15;
        if (side.code) {
          const lines = side.code.split("\n").length;
          const ch = Math.min(0.6 + lines * 0.3, 3.0);
          codeBox(sl, C, side.code, { x: x + 0.3, y, w: cw - 0.6, h: ch, file: side.file, lang: side.lang || langOf(side.file) });
          y += ch + 0.25;
        }
        if (side.bullets) sl.addText(bulletRuns(side.bullets, C, { fontSize: d.fs || 17, space: 8 }), { x: x + 0.3, y, w: cw - 0.6, h: BOTTOM - y - 0.2, valign: "top", margin: 0, isTextBox: true });
      });
    } else if (d.t === "steps") {
      const n = d.items.length, gap = 0.3, cw = (CW - gap * (n - 1)) / n;
      const sfs = d.fs || (n >= 5 ? 15 : 17);
      const lines = Math.max(...d.items.map(([, desc]) => Math.ceil((desc.length * 0.45 * sfs) / 72 / (cw - 0.5))));
      const boxH = Math.max(2.0, 1.25 + (lines * sfs * 1.3) / 72 + 0.35);
      const top0 = d.lead ? TOP + 0.9 : TOP + 0.1;
      const y = top0 + Math.max(0, (BOTTOM - top0 - (1.35 + boxH)) / 2);
      if (d.lead) sl.addText(runs(d.lead, { rtlMode: true, align: "right", fontSize: 19, color: C.text2, codeColor: C.accent5 }), { x: M, y: TOP, w: CW, h: 0.7, valign: "top", margin: 0, isTextBox: true });
      for (let i = 0; i < n; i++) {
        const x = W - M - (i + 1) * cw - i * gap;
        if (i < n - 1) sl.addShape("line", { x: x - gap - 0.05, y: y + 0.55, w: gap + 0.1 + cw / 2 - 0.55, h: 0, line: { color: C.text2, width: 2, dashType: "dash" } });
        sl.addShape("ellipse", { x: x + cw / 2 - 0.55, y, w: 1.1, h: 1.1, fill: { color: ACC }, line: { type: "none" }, objectName: `step-${i + 1}` });
        sl.addText(String(i + 1), { x: x + cw / 2 - 0.55, y, w: 1.1, h: 1.1, fontSize: 32, bold: true, color: ON_ACC, align: "center", valign: "middle", margin: 0, isTextBox: true });
        const [head, desc] = d.items[i];
        sl.addShape("roundRect", { x, y: y + 1.35, w: cw, h: boxH, rectRadius: 0.12, fill: { color: C.background2 }, line: { type: "none" } });
        sl.addText(runs(head, { rtlMode: true, align: "center", fontSize: 19, bold: true, color: C.text1, codeColor: C.accent5 }), { x: x + 0.2, y: y + 1.5, w: cw - 0.4, h: 0.75, valign: "middle", margin: 0, isTextBox: true });
        sl.addText(runs(desc, { rtlMode: true, align: "right", fontSize: sfs, color: C.text1, codeColor: C.accent5 }), { x: x + 0.25, y: y + 2.35, w: cw - 0.5, h: boxH - 1.2, valign: "top", margin: 0, isTextBox: true });
      }
    } else if (d.t === "table") {
      const cols = d.head.length;
      const mk = (txt, hdr) => {
        const isCode = /^`[^`]+`$/.test(txt);
        if (!isCode && txt.includes("`"))
          return { text: runs(txt, { rtlMode: true, align: "right", color: hdr ? C.background1 : C.text1, codeColor: C.accent5, fontSize: d.fs || 16 }), options: { align: "right", rtlMode: true } };
        return {
          text: isCode ? txt.slice(1, -1) : txt,
          options: isCode
            ? { fontFace: "Courier New", align: "left", color: hdr ? C.background1 : C.accent5, bold: true, rtlMode: false }
            : { align: "right", rtlMode: true, color: hdr ? C.background1 : C.text1, bold: !!hdr },
        };
      };
      const rows = [d.head.map((h) => ({ ...mk(h, true), options: { ...mk(h, true).options, fill: { color: C.text1 } } })).reverse()];
      d.rows.forEach((r, i) => rows.push(r.map((c) => { const o = mk(c); o.options.fill = { color: i % 2 ? C.background1 : C.background2 }; return o; }).reverse()));
      const colW = (d.colW || Array(cols).fill(CW / cols)).slice().reverse();
      const rowH = Math.min(0.62, (BOTTOM - TOP - 0.1) / rows.length);
      sl.addTable(rows, { x: M, y: d.lead ? TOP + 0.75 : TOP, w: CW, colW, rowH, fontSize: d.fs || 16, valign: "middle", border: { type: "solid", pt: 1, color: THEME.colors.lt1 }, margin: [4, 10, 4, 10] });
      if (d.lead) sl.addText(runs(d.lead, { rtlMode: true, align: "right", fontSize: 19, color: C.text2, codeColor: C.accent5 }), { x: M, y: TOP, w: CW, h: 0.6, valign: "top", margin: 0, isTextBox: true });
    } else if (d.t === "activity") {
      sl.addShape("roundRect", { x: M, y: TOP, w: 3.6, h: BOTTOM - TOP, rectRadius: 0.15, fill: { color: ACC }, line: { type: "none" }, objectName: "activity-panel" });
      sl.addImage({ data: await icon("FaLaptopCode", onAccHex), x: M + 1.15, y: TOP + 0.5, w: 1.3, h: 1.3, altText: "نشاط" });
      sl.addText("نشاط عملي", { x: M, y: TOP + 2.0, w: 3.6, h: 0.6, fontSize: 24, bold: true, color: ON_ACC, align: "center", margin: 0, rtlMode: true, isTextBox: true });
      sl.addText(String(d.minutes), { x: M, y: TOP + 2.75, w: 3.6, h: 1.1, fontSize: 60, bold: true, color: ON_ACC, align: "center", margin: 0, isTextBox: true });
      sl.addText("دقيقة", { x: M, y: TOP + 3.85, w: 3.6, h: 0.5, fontSize: 18, color: ON_ACC, align: "center", margin: 0, rtlMode: true, isTextBox: true });
      if (d.file) sl.addText(d.file, { x: M + 0.2, y: BOTTOM - 0.75, w: 3.2, h: 0.45, fontSize: 12, fontFace: "Courier New", color: ON_ACC, align: "center", margin: 0, isTextBox: true });
      const x0 = M + 4.0, w0 = W - M - x0;
      let y = TOP;
      if (d.lead) {
        sl.addText(runs(d.lead, { rtlMode: true, align: "right", fontSize: 19, color: C.text2, codeColor: C.accent5 }), { x: x0, y, w: w0, h: 0.8, valign: "top", margin: 0, isTextBox: true });
        y += 0.9;
      }
      sl.addText(bulletRuns(d.steps, C, { numbered: true, fontSize: d.fs || 18, space: 12 }), { x: x0, y, w: w0, h: BOTTOM - y, valign: "top", margin: 0, isTextBox: true });
    } else throw new Error("unknown slide type " + d.t);
    sl.addNotes(d.notes || "اشرح الفكرة بمثال حي في المحرر، واطلب من الطلاب تجربتها على أجهزتهم.");
  }

  // 5) أسئلة المراجعة
  pres.addSection({ title: "الختام" });
  sl = content("الختام");
  T(sl, "أسئلة مراجعة سريعة");
  {
    const q = s.quiz, n = q.length, cols = 2, rowsN = Math.ceil(n / 2), gap = 0.35;
    const cw = (CW - gap) / 2, ch = Math.min(2.0, (BOTTOM - TOP - gap * (rowsN - 1)) / rowsN);
    const y0 = TOP + (BOTTOM - TOP - (ch * rowsN + gap * (rowsN - 1))) / 2 - 0.2;
    for (let i = 0; i < n; i++) {
      const col = i % cols, row = Math.floor(i / cols);
      const x = W - M - (col + 1) * cw - col * gap, y = y0 + row * (ch + gap);
      sl.addShape("roundRect", { x, y, w: cw, h: ch, rectRadius: 0.15, fill: { color: C.background2 }, line: { type: "none" }, objectName: `q-${i + 1}` });
      sl.addShape("ellipse", { x: x + cw - 0.95, y: y + 0.3, w: 0.65, h: 0.65, fill: { color: C.text1 }, line: { type: "none" } });
      sl.addText(String(i + 1), { x: x + cw - 0.95, y: y + 0.3, w: 0.65, h: 0.65, fontSize: 20, bold: true, color: C.background1, align: "center", valign: "middle", margin: 0, isTextBox: true });
      sl.addText(runs(q[i][0], { rtlMode: true, align: "right", fontSize: 20, color: C.text1, codeColor: C.accent5 }), { x: x + 0.3, y: y + 0.25, w: cw - 1.45, h: ch - 0.5, valign: "top", margin: 0, isTextBox: true });
    }
  }
  sl.addNotes("الإجابات النموذجية:\n" + s.quiz.map((q, i) => `${i + 1}) ${q[1]}`).join("\n"));

  // 6) الواجب
  sl = content("الختام");
  T(sl, "الواجب المنزلي");
  {
    sl.addShape("roundRect", { x: M, y: TOP, w: 3.6, h: BOTTOM - TOP, rectRadius: 0.15, fill: { color: C.text1 }, line: { type: "none" }, objectName: "hw-panel" });
    await circleIcon(sl, "FaHome", M + 1.2, TOP + 0.45, 1.2, ACC, onAccHex);
    sl.addText(`واجب ${pad(s.n)}`, { x: M, y: TOP + 1.9, w: 3.6, h: 0.6, fontSize: 26, bold: true, color: C.background1, align: "center", margin: 0, rtlMode: true, isTextBox: true });
    sl.addText(`التسليم: ${s.hw.due || "قبل بداية الجلسة القادمة"}`, { x: M + 0.25, y: TOP + 2.6, w: 3.1, h: 0.9, fontSize: 15, color: C.background2, align: "center", margin: 0, rtlMode: true, isTextBox: true });
    sl.addText(s.hw.rubric.reduce((a, r) => a + r[1], 0) ? `الدرجة: ${s.hw.rubric.reduce((a, r) => a + r[1], 0)} نقطة` : "اختياري بدون درجة", { x: M + 0.25, y: TOP + 3.5, w: 3.1, h: 0.5, fontSize: 15, color: C.background2, align: "center", margin: 0, rtlMode: true, isTextBox: true });
    sl.addText(`homework/`, { x: M + 0.25, y: BOTTOM - 0.75, w: 3.1, h: 0.45, fontSize: 13, fontFace: "Courier New", color: C.background2, align: "center", margin: 0, isTextBox: true });
    const x0 = M + 4.0, w0 = W - M - x0;
    sl.addText(runs(s.hw.title, { rtlMode: true, align: "right", fontSize: 22, bold: true, color: C.text1, codeColor: C.accent5 }), { x: x0, y: TOP, w: w0, h: 0.6, valign: "middle", margin: 0, isTextBox: true });
    sl.addText(bulletRuns(s.hw.tasks, C, { numbered: true, fontSize: s.hw.fs || 17, space: 9 }), { x: x0, y: TOP + 0.8, w: w0, h: BOTTOM - TOP - 0.8, valign: "top", margin: 0, isTextBox: true });
  }
  sl.addNotes("وضّح للطلاب معايير التقييم الموجودة في ملف homework/README.md، وأكّد على موعد التسليم وطريقة التسليم.");

  // 7) الخلاصة
  sl = pres.addSlide({ masterName: "COVER", sectionTitle: "الختام" });
  sl.addText(`الجلسة ${pad(s.n)}  ·  الخلاصة`, { placeholder: "kicker", rtlMode: true });
  sl.addText("ماذا تعلّمنا اليوم؟", { placeholder: "title", rtlMode: true });
  sl.addText(bulletRuns(s.summary, C, { fontSize: 20, color: C.background1, codeColor: accHex === THEME.colors.accent3 ? C.accent3 : C.background2, space: 8 }), { x: 4.4, y: 3.25, w: 8.33, h: 2.8, valign: "top", margin: 0, isTextBox: true });
  sl.addShape("roundRect", { x: 0.9, y: 2.15, w: 2.9, h: 2.7, rectRadius: 0.15, fill: { color: ACC }, line: { type: "none" }, objectName: "next" });
  sl.addText(s.next ? "الجلسة القادمة" : "نهاية الدورة", { x: 1.05, y: 2.4, w: 2.6, h: 0.5, fontSize: 16, color: ON_ACC, align: "center", margin: 0, rtlMode: true, isTextBox: true });
  sl.addText(s.next || "مبروك التخرّج!", { x: 1.05, y: 2.95, w: 2.6, h: 1.7, fontSize: 21, bold: true, color: ON_ACC, align: "center", valign: "middle", margin: 0, rtlMode: true, isTextBox: true });
  sl.addNotes("اختم بسؤال: ما أهم شيء تعلمته اليوم؟ استمع لإجابتين أو ثلاث، ثم ذكّر بالواجب والجلسة القادمة.");

  const dir = path.join(KIT, "sessions", `${pad(s.n)}-${s.slug}`);
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, `الجلسة-${pad(s.n)}-عرض.pptx`);
  await pres.writeFile({ fileName: file });
  await applyTheme(file, THEME);
  return { dir, file };
}

// ---------- ملفات Markdown ----------
function listFiles(dir, base = dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? listFiles(p, base) : [path.relative(base, p)];
  }).sort();
}
const strip = (t) => t.replace(/\*\*/g, "**"); // markdown نفسه

function writeMarkdown(s, dir) {
  const mod = MODULES[s.module];
  const ex = listFiles(path.join(dir, "examples"));
  const total = s.agenda.reduce((a, b) => a + b[0], 0);
  const md = [];
  md.push(`# الجلسة ${pad(s.n)}: ${s.title}`, "");
  md.push(`> **الوحدة:** ${mod.name} · **المدة:** ${total} دقيقة · **العرض التقديمي:** \`الجلسة-${pad(s.n)}-عرض.pptx\``, "");
  md.push(s.subtitle, "");
  md.push("## أهداف الجلسة", "", ...s.goals.map((g) => `- ${strip(g)}`), "");
  md.push("## خطة الجلسة (التوقيت)", "", "| الدقائق | النشاط |", "|---|---|", ...s.agenda.map(([m, t]) => `| ${m} | ${t} |`), "");
  md.push("## محاور الشرح (حسب ترتيب الشرائح)", "", ...s.slides.map((d, i) => `${i + 1}. ${d.title}${d.t === "activity" ? ` — *نشاط عملي ${d.minutes} دقيقة*` : ""}`), "");
  md.push("## ملفات الجلسة", "");
  if (ex.length) {
    md.push("| الملف | الوصف |", "|---|---|");
    ex.forEach((f) => md.push(`| \`examples/${f}\` | ${(s.files && s.files[f]) || "مثال يُكتب مباشرة أمام الطلاب"} |`));
  } else md.push("لا توجد ملفات أمثلة لهذه الجلسة.");
  md.push("", "## ملاحظات للمدرّب", "", ...s.teach.map((t) => `- ${t}`), "");
  md.push("## أخطاء شائعة عند الطلاب", "", ...s.mistakes.map((t) => `- ${t}`), "");
  md.push("## أسئلة المراجعة مع الإجابات", "", ...s.quiz.map((q, i) => `${i + 1}. **${q[0]}**  \n   الإجابة: ${q[1]}`), "");
  md.push("## الواجب", "", `انظر [homework/README.md](homework/README.md) — ${s.hw.title}`, "");
  fs.writeFileSync(path.join(dir, "README.md"), md.join("\n"));

  const hwDir = path.join(dir, "homework");
  fs.mkdirSync(hwDir, { recursive: true });
  const sol = listFiles(path.join(hwDir, "solution"));
  const st = listFiles(path.join(hwDir, "starter"));
  const h = [];
  const pts = s.hw.rubric.reduce((a, r) => a + r[1], 0);
  h.push(`# واجب الجلسة ${pad(s.n)}: ${s.hw.title}`, "");
  h.push(`> **التسليم:** ${s.hw.due || "قبل بداية الجلسة القادمة"} · **الدرجة:** ${pts} نقطة`, "");
  if (s.hw.intro) h.push(s.hw.intro, "");
  h.push("## المطلوب", "", ...s.hw.tasks.map((t, i) => `${i + 1}. ${t}`), "");
  if (s.hw.bonus) h.push("## تحدٍّ إضافي (اختياري)", "", ...s.hw.bonus.map((t) => `- ${t}`), "");
  h.push("## ما يُسلَّم", "", ...(s.hw.deliver || ["مجلد مضغوط (ZIP) يحتوي ملفات المشروع، أو رابط مستودع GitHub."]).map((t) => `- ${t}`), "");
  if (st.length) h.push("## ملفات البداية", "", ...st.map((f) => `- \`starter/${f}\``), "");
  h.push("## معايير التقييم", "", "| المعيار | النقاط |", "|---|---|", ...s.hw.rubric.map(([c, p]) => `| ${c} | ${p} |`), `| **المجموع** | **${pts}** |`, "");
  h.push("---", "", "## ملاحظات المدرّب عند التصحيح (لا تُعطى للطلاب)", "", ...s.hw.notes.map((t) => `- ${t}`), "");
  if (sol.length) h.push("### الحل النموذجي", "", ...sol.map((f) => `- \`solution/${f}\``), "");
  fs.writeFileSync(path.join(hwDir, "README.md"), h.join("\n"));
}

module.exports = { icon, runs, bulletRuns, SESSIONS };
if (require.main === module) (async () => {
  const want = process.argv.slice(2).map(Number);
  for (const s of SESSIONS) {
    if (want.length && !want.includes(s.n)) continue;
    const { dir, file } = await buildDeck(s);
    writeMarkdown(s, dir);
    console.log("✓", path.relative(KIT, file));
  }
})().catch((e) => { console.error(e); process.exit(1); });

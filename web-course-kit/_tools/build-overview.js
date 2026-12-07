// عرض تعريفي بالدورة يُقدَّم لإدارة المركز
const path = require("path");
const pptxgen = require("pptxgenjs");
const { applyTheme } = require("./apply_theme.js");
const { COURSE, THEME, MODULES } = require("./theme.js");
const { icon, runs, bulletRuns, SESSIONS } = require("./build.js");

const W = 13.333, M = 0.6, CW = W - 2 * M, TOP = 1.55, BOTTOM = 6.75;
const OUT = path.resolve(__dirname, "..", "00-عرض-الدورة-للإدارة.pptx");

(async () => {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_WIDE";
  pres.rtlMode = true;
  pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
  pres.title = COURSE.name;
  pres.subject = "مقترح برنامج تدريبي";
  const C = pres.SchemeColor;
  const HEX = THEME.colors;
  const R = (t, o = {}) => runs(t, { rtlMode: true, align: "right", fontSize: 18, color: C.text1, codeColor: C.accent5, ...o });

  pres.defineSlideMaster({
    title: "DARK",
    background: { color: HEX.dk1 },
    objects: [
      { placeholder: { options: { name: "kicker", type: "body", x: 4.4, y: 1.55, w: 8.33, h: 0.5, fontSize: 18, color: C.background2, align: "right", margin: 0 }, text: "" } },
      { placeholder: { options: { name: "title", type: "title", x: 4.4, y: 2.15, w: 8.33, h: 2.0, fontSize: 44, bold: true, color: C.background1, align: "right", valign: "top", margin: 0 }, text: "" } },
    ],
  });
  pres.defineSlideMaster({
    title: "CONTENT",
    background: { color: HEX.lt1 },
    slideNumber: { x: 0.6, y: 6.98, w: 0.6, h: 0.3, fontSize: 11, color: HEX.dk2, align: "left" },
    objects: [
      { placeholder: { options: { name: "title", type: "title", x: M, y: 0.42, w: CW, h: 0.9, fontSize: 34, bold: true, color: C.text1, align: "right", valign: "middle", margin: 0 }, text: "" } },
      { text: { text: `${COURSE.short}  |  مقترح البرنامج التدريبي`, options: { x: 6.0, y: 6.98, w: 6.73, h: 0.3, fontSize: 11, color: C.text2, align: "right", margin: 0, rtlMode: true } } },
    ],
  });
  const content = (sec, title) => {
    const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: sec });
    s.addText(title, { placeholder: "title", rtlMode: true });
    return s;
  };
  const circle = async (s, name, x, y, d, fill, iconHex = "FFFFFF") => {
    s.addShape("ellipse", { x, y, w: d, h: d, fill: { color: fill }, line: { type: "none" } });
    s.addImage({ data: await icon(name, iconHex), x: x + d * 0.24, y: y + d * 0.24, w: d * 0.52, h: d * 0.52, altText: "" });
  };
  const box = (s, x, y, w, h, fill = C.background2) => s.addShape("roundRect", { x, y, w, h, rectRadius: 0.15, fill: { color: fill }, line: { type: "none" } });

  // 1) الغلاف
  pres.addSection({ title: "المقدمة" });
  let s = pres.addSlide({ masterName: "DARK", sectionTitle: "المقدمة" });
  s.addText("مقترح برنامج تدريبي مقدَّم لإدارة المركز", { placeholder: "kicker", rtlMode: true });
  s.addText("دورة تطوير واجهات الويب", { placeholder: "title", rtlMode: true });
  s.addText(R("HTML · CSS · JavaScript — من الصفر حتى موقع تفاعلي منشور على الإنترنت", { fontSize: 22, color: C.background2 }), { x: 4.4, y: 3.5, w: 8.33, h: 1.0, valign: "top", margin: 0, isTextBox: true });
  const mods = ["html", "css", "js"];
  for (let i = 0; i < 3; i++) {
    const m = MODULES[mods[i]];
    await circle(s, m.icon, 0.9 + (i % 2) * 1.5, 1.7 + i * 1.25, 1.4, C[m.accent], m.onAccentScheme === "text1" ? HEX.dk1 : "FFFFFF");
  }
  s.addText("24 جلسة · 48 ساعة · 8 أسابيع", { x: 4.4, y: 5.2, w: 8.33, h: 0.5, fontSize: 18, bold: true, color: C.accent3, align: "right", margin: 0, rtlMode: true, isTextBox: true });
  s.addNotes("افتتح بالتعريف بنفسك وبخبرتك، ثم قدّم فكرة الدورة في جملة واحدة: نأخذ المتدرب من الصفر إلى موقع حقيقي منشور على الإنترنت خلال 8 أسابيع.");

  // 2) لماذا هذه الدورة؟
  s = content("المقدمة", "لماذا دورة تطوير الويب؟");
  {
    const items = [
      ["طلب متزايد في سوق العمل", "تطوير الويب من أكثر المهارات طلبًا محليًا وعن بعد، وهو بوابة لمهن البرمجة كلها", "FaBriefcase"],
      ["تكلفة بدء منخفضة", "يكفي حاسوب واتصال إنترنت وبرامج مجانية، دون أجهزة أو تراخيص مكلفة", "FaHandHoldingUsd"],
      ["نتيجة ملموسة وسريعة", "يخرج المتدرب بمشاريع حقيقية منشورة على الإنترنت يضيفها لسيرته الذاتية", "FaRocket"],
    ];
    const gap = 0.35, cw = (CW - 2 * gap) / 3;
    for (let i = 0; i < 3; i++) {
      const x = W - M - (i + 1) * cw - i * gap, y = 2.2;
      box(s, x, y, cw, 3.6);
      await circle(s, items[i][2], x + cw - 1.2, y + 0.35, 0.9, C.accent2);
      s.addText(R(items[i][0], { fontSize: 21, bold: true }), { x: x + 0.3, y: y + 1.45, w: cw - 0.6, h: 0.7, valign: "middle", margin: 0, isTextBox: true });
      s.addText(R(items[i][1], { fontSize: 17 }), { x: x + 0.3, y: y + 2.25, w: cw - 0.6, h: 1.7, valign: "top", margin: 0, isTextBox: true });
    }
  }
  s.addNotes("ركّز على القيمة للمركز: دورة مطلوبة، لا تحتاج تجهيزات خاصة، ونتائجها مرئية تصلح للتسويق للدفعات القادمة.");

  // 3) الدورة في أرقام
  s = content("المقدمة", "الدورة في أرقام");
  {
    const stats = [["24", "جلسة تدريبية"], ["48", "ساعة تدريب عملي"], ["8", "أسابيع (3 جلسات أسبوعيًا)"], ["23", "واجبًا ومشروعًا تطبيقيًا"]];
    const gap = 0.35, cw = (CW - 3 * gap) / 4;
    stats.forEach(([num, label], i) => {
      const x = W - M - (i + 1) * cw - i * gap;
      box(s, x, 2.0, cw, 3.0, i === 0 ? C.text1 : C.background2);
      s.addText(num, { x, y: 2.3, w: cw, h: 1.5, fontSize: 66, bold: true, color: i === 0 ? C.background1 : C.accent2, align: "center", margin: 0, isTextBox: true });
      s.addText(label, { x: x + 0.2, y: 3.9, w: cw - 0.4, h: 0.8, fontSize: 18, color: i === 0 ? C.background2 : C.text1, align: "center", valign: "top", margin: 0, rtlMode: true, isTextBox: true });
    });
    s.addText(R("كل جلسة ساعتان: نصفها شرح بالأمثلة الحية ونصفها تطبيق عملي داخل القاعة. ويمكن تنفيذها في **12 أسبوعًا** بمعدل جلستين أسبوعيًا.", { fontSize: 18, color: C.text2 }), { x: M, y: 5.4, w: CW, h: 0.9, valign: "top", margin: 0, isTextBox: true });
  }
  s.addNotes("23 = 20 واجبًا + مشروعان مصغّران + المشروع النهائي.");

  // 4) الفئة المستهدفة والمخرجات
  s = content("المقدمة", "لمن الدورة؟ وماذا سيتعلم المتدرب؟");
  {
    const gap = 0.4, cw = (CW - gap) / 2;
    box(s, W - M - cw, TOP, cw, BOTTOM - TOP);
    box(s, M, TOP, cw, BOTTOM - TOP);
    await circle(s, "FaUsers", W - M - 1.15, TOP + 0.3, 0.8, C.accent2);
    await circle(s, "FaGraduationCap", M + cw - 1.15, TOP + 0.3, 0.8, C.accent4);
    s.addText(R("الفئة المستهدفة", { fontSize: 22, bold: true }), { x: W - M - cw + 0.3, y: TOP + 0.35, w: cw - 1.6, h: 0.7, valign: "middle", margin: 0, isTextBox: true });
    s.addText(R("المخرجات", { fontSize: 22, bold: true }), { x: M + 0.3, y: TOP + 0.35, w: cw - 1.6, h: 0.7, valign: "middle", margin: 0, isTextBox: true });
    s.addText(bulletRuns(["مبتدئون تمامًا، دون أي خبرة برمجية سابقة", "16 سنة فأكثر: طلاب جامعات ومدارس وخريجون", "من يرغب بتغيير مساره المهني أو العمل الحر", "يجيد استخدام الحاسوب والإنترنت", "العدد المثالي: **12–20 متدربًا**"], C, { fontSize: 17, space: 10 }), { x: W - M - cw + 0.3, y: TOP + 1.4, w: cw - 0.6, h: 3.6, valign: "top", margin: 0, isTextBox: true });
    s.addText(bulletRuns(["بناء صفحات ويب دلالية ومنظمة", "تصاميم متجاوبة مع الجوال والكمبيوتر", "برمجة التفاعل بلغة JavaScript", "جلب البيانات من الإنترنت وحفظها", "Git و GitHub ونشر المواقع مجانًا", "**ملف أعمال** فيه 3 مشاريع منشورة"], C, { fontSize: 17, space: 10 }), { x: M + 0.3, y: TOP + 1.4, w: cw - 0.6, h: 3.6, valign: "top", margin: 0, isTextBox: true });
  }
  s.addNotes("المخرج الأهم الذي يهم الطالب وولي الأمر: ملف أعمال حقيقي منشور على الإنترنت.");

  // 5) خريطة الطريق
  pres.addSection({ title: "المنهج" });
  s = content("المنهج", "خريطة الطريق: أربع وحدات متدرجة");
  {
    const units = [
      ["html", "HTML", "5 جلسات", "الهيكل: نصوص، روابط، صور، جداول، نماذج، HTML الدلالي", "مشروع: صفحة ملف شخصي"],
      ["css", "CSS", "8 جلسات", "التنسيق: المحددات، الصندوق، Flexbox، Grid، التجاوب، الحركة", "مشروع: صفحة هبوط متجاوبة"],
      ["js", "JavaScript", "9 جلسات", "البرمجة: المتغيرات، الدوال، المصفوفات، DOM، الأحداث، Fetch", "تطبيقات: مهام، مصاريف، دول العالم"],
      ["project", "المشروع النهائي", "جلستان", "Git و GitHub، النشر، مراجعة الكود، العرض", "موقع تفاعلي منشور"],
    ];
    const gap = 0.3, cw = (CW - 3 * gap) / 4, y = TOP + 0.1;
    for (let i = 0; i < 4; i++) {
      const [k, name, count, desc, out] = units[i];
      const mod = MODULES[k], x = W - M - (i + 1) * cw - i * gap;
      const onAcc = mod.onAccentScheme === "text1" ? C.text1 : C.background1;
      box(s, x, y, cw, 1.5, C[mod.accent]);
      s.addText(name, { x: x + 0.2, y: y + 0.15, w: cw - 0.4, h: 0.6, fontSize: 24, bold: true, color: onAcc, align: "center", margin: 0, isTextBox: true });
      s.addText(count, { x: x + 0.2, y: y + 0.8, w: cw - 0.4, h: 0.5, fontSize: 18, color: onAcc, align: "center", margin: 0, rtlMode: true, isTextBox: true });
      box(s, x, y + 1.7, cw, 3.35);
      s.addText(R(desc, { fontSize: 16 }), { x: x + 0.25, y: y + 1.9, w: cw - 0.5, h: 1.9, valign: "top", margin: 0, isTextBox: true });
      s.addText(R(out, { fontSize: 15, bold: true, color: C.text2 }), { x: x + 0.25, y: y + 3.95, w: cw - 0.5, h: 0.9, valign: "bottom", margin: 0, isTextBox: true });
      if (i < 3) s.addText("←", { x: x - gap - 0.02, y: y + 0.45, w: gap + 0.04, h: 0.6, fontSize: 20, bold: true, color: C.text2, align: "center", margin: 0, isTextBox: true });
    }
  }
  s.addNotes("كل وحدة تبني على السابقة. والمشاريع تراكمية: صفحة الملف الشخصي تُكتب في HTML ثم تُنسّق في CSS.");

  // 6–8) جداول الجلسات
  const unitTable = (title, keys) => {
    const sl = content("المنهج", title);
    const list = SESSIONS.filter((x) => keys.includes(x.module));
    const rows = [[
      { text: "#", options: { bold: true, color: C.background1, fill: { color: C.text1 }, align: "center" } },
      { text: "الجلسة", options: { bold: true, color: C.background1, fill: { color: C.text1 }, align: "right", rtlMode: true } },
      { text: "النشاط / الواجب", options: { bold: true, color: C.background1, fill: { color: C.text1 }, align: "right", rtlMode: true } },
    ].reverse()];
    list.forEach((x, i) => {
      const fill = { color: i % 2 ? C.background1 : C.background2 };
      rows.push([
        { text: String(x.n), options: { fill, align: "center", bold: true, color: C[MODULES[x.module].accent === "accent3" ? "text1" : MODULES[x.module].accent] } },
        { text: x.title, options: { fill, align: "right", rtlMode: true, color: C.text1 } },
        { text: x.hw.title.replace(/\*\*|`/g, ""), options: { fill, align: "right", rtlMode: true, color: C.text2 } },
      ].reverse());
    });
    const rowH = Math.min(0.56, (BOTTOM - TOP) / rows.length);
    sl.addTable(rows, { x: M, y: TOP, w: CW, colW: [5.0, 6.13, 1.0], rowH, fontSize: 15, valign: "middle", border: { type: "solid", pt: 1, color: HEX.lt1 }, margin: [3, 10, 3, 10] });
    sl.addNotes("كل جلسة لها خطة مفصلة بالدقائق وعرض تقديمي وأمثلة وواجب مع معايير تقييم ضمن الحقيبة.");
  };
  unitTable("جلسات وحدة HTML والمشروع النهائي", ["html", "project"]);
  unitTable("جلسات وحدة CSS", ["css"]);
  unitTable("جلسات وحدة JavaScript", ["js"]);

  // 9) هيكل الجلسة
  pres.addSection({ title: "التنفيذ" });
  s = content("التنفيذ", "كيف تسير كل جلسة؟");
  {
    const steps = [["مراجعة", "10 د", "مناقشة الواجب السابق والإجابة عن الأسئلة"], ["شرح حي", "60–70 د", "أمثلة تُكتب مباشرة أمام المتدربين مع العرض التقديمي"], ["تطبيق عملي", "25–45 د", "نشاط داخل القاعة بإشراف المدرّب ومساعدته"], ["ختام", "5–10 د", "أسئلة مراجعة سريعة وتوضيح الواجب الجديد"]];
    const gap = 0.35, cw = (CW - 3 * gap) / 4, y = TOP + 0.4;
    for (let i = 0; i < 4; i++) {
      const x = W - M - (i + 1) * cw - i * gap;
      if (i < 3) s.addShape("line", { x: x - gap - 0.05, y: y + 0.6, w: gap + 0.1 + cw / 2 - 0.6, h: 0, line: { color: HEX.dk2, width: 2, dashType: "dash" } });
      s.addShape("ellipse", { x: x + cw / 2 - 0.6, y, w: 1.2, h: 1.2, fill: { color: C.accent2 }, line: { type: "none" } });
      s.addText(String(i + 1), { x: x + cw / 2 - 0.6, y, w: 1.2, h: 1.2, fontSize: 34, bold: true, color: C.background1, align: "center", valign: "middle", margin: 0, isTextBox: true });
      box(s, x, y + 1.5, cw, 2.9);
      s.addText(steps[i][0], { x, y: y + 1.65, w: cw, h: 0.6, fontSize: 22, bold: true, color: C.text1, align: "center", margin: 0, rtlMode: true, isTextBox: true });
      s.addText(steps[i][1], { x, y: y + 2.25, w: cw, h: 0.5, fontSize: 18, bold: true, color: C.accent2, align: "center", margin: 0, rtlMode: true, isTextBox: true });
      s.addText(R(steps[i][2], { fontSize: 16, align: "center" }), { x: x + 0.25, y: y + 2.85, w: cw - 0.5, h: 1.4, valign: "top", margin: 0, isTextBox: true });
    }
  }
  s.addNotes("هذا الهيكل ثابت في كل الجلسات، والتوقيت التفصيلي لكل جلسة موجود في خطة الجلسة.");

  // 10) منهجية التدريس
  s = content("التنفيذ", "منهجية التدريس");
  {
    const items = [
      ["التعلم بالممارسة", "نشاط عملي في كل جلسة، و20 واجبًا تطبيقيًا تُصحَّح بمعايير معلنة", "FaLaptopCode"],
      ["البرمجة الحية", "المدرّب يكتب الكود أمام المتدربين خطوة بخطوة ويشرح كل قرار", "FaChalkboardTeacher"],
      ["مشاريع تراكمية", "كل واجب يبني على ما قبله حتى يتشكل ملف أعمال كامل", "FaLayerGroup"],
      ["مهارات سوق العمل", "أدوات المطوّر، Git، مراجعة الكود، النشر، والعرض أمام الآخرين", "FaBriefcase"],
    ];
    const gap = 0.35, cw = (CW - gap) / 2, ch = 2.35;
    for (let i = 0; i < 4; i++) {
      const col = i % 2, row = Math.floor(i / 2);
      const x = W - M - (col + 1) * cw - col * gap, y = TOP + 0.1 + row * (ch + gap);
      box(s, x, y, cw, ch);
      await circle(s, items[i][2], x + cw - 1.15, y + 0.3, 0.8, C.accent2);
      s.addText(R(items[i][0], { fontSize: 21, bold: true }), { x: x + 0.3, y: y + 0.35, w: cw - 1.65, h: 0.7, valign: "middle", margin: 0, isTextBox: true });
      s.addText(R(items[i][1], { fontSize: 17 }), { x: x + 0.3, y: y + 1.2, w: cw - 0.6, h: 0.95, valign: "top", margin: 0, isTextBox: true });
    }
  }
  s.addNotes("أكّد أن نسبة التطبيق العملي عالية جدًا، وأن المتدرب لا يخرج بمعلومات نظرية بل بمشاريع.");

  // 11) التقييم
  s = content("التنفيذ", "نظام التقييم والشهادة");
  {
    const parts = [["10%", "الحضور والمشاركة"], ["40%", "الواجبات المنزلية"], ["20%", "المشروعان المصغّران"], ["30%", "المشروع النهائي"]];
    const gap = 0.35, cw = (CW - 3 * gap) / 4;
    parts.forEach(([p, l], i) => {
      const x = W - M - (i + 1) * cw - i * gap;
      box(s, x, TOP + 0.1, cw, 2.6, i === 3 ? C.accent4 : C.background2);
      s.addText(p, { x, y: TOP + 0.35, w: cw, h: 1.3, fontSize: 56, bold: true, color: i === 3 ? C.background1 : C.accent2, align: "center", margin: 0, isTextBox: true });
      s.addText(l, { x: x + 0.2, y: TOP + 1.75, w: cw - 0.4, h: 0.7, fontSize: 18, bold: true, color: i === 3 ? C.background1 : C.text1, align: "center", margin: 0, rtlMode: true, isTextBox: true });
    });
    box(s, M, TOP + 3.0, CW, 2.1);
    await circle(s, "FaAward", W - M - 1.15, TOP + 3.3, 0.8, C.accent3, HEX.dk1);
    s.addText(R("شروط الحصول على شهادة الإتمام", { fontSize: 21, bold: true }), { x: M + 0.3, y: TOP + 3.35, w: CW - 1.7, h: 0.7, valign: "middle", margin: 0, isTextBox: true });
    s.addText(bulletRuns(["حضور **80%** من الجلسات على الأقل", "تسليم المشروع النهائي منشورًا على الإنترنت وعرضه", "الحصول على **60 درجة** فأكثر من 100"], C, { fontSize: 17, space: 6 }), { x: M + 0.3, y: TOP + 4.1, w: CW - 1.7, h: 1.0, valign: "top", margin: 0, isTextBox: true });
  }
  s.addNotes("سجل الدرجات (Excel) جاهز ضمن الحقيبة ويحسب الدرجة النهائية تلقائيًا.");

  // 12) محتويات الحقيبة
  s = content("التنفيذ", "ماذا تتضمن الحقيبة التعليمية؟");
  {
    const items = [
      ["24 عرضًا تقديميًا", "PowerPoint جاهز لكل جلسة، مع ملاحظات المتحدث للمدرّب", "FaFilePowerpoint"],
      ["24 خطة جلسة", "الأهداف، التوقيت بالدقيقة، الأخطاء الشائعة، أسئلة المراجعة مع إجاباتها", "FaClipboardList"],
      ["ملفات الأمثلة والحلول", "كود كل الأمثلة والأنشطة الصفية جاهز للتشغيل", "FaCode"],
      ["الواجبات والتقييم", "نص الواجب، معايير التقييم، ملاحظات التصحيح، الحل النموذجي، سجل الدرجات", "FaTasks"],
    ];
    const gap = 0.35, cw = (CW - gap) / 2, ch = 2.35;
    for (let i = 0; i < 4; i++) {
      const col = i % 2, row = Math.floor(i / 2);
      const x = W - M - (col + 1) * cw - col * gap, y = TOP + 0.1 + row * (ch + gap);
      box(s, x, y, cw, ch);
      await circle(s, items[i][2], x + cw - 1.15, y + 0.3, 0.8, C.accent1);
      s.addText(R(items[i][0], { fontSize: 21, bold: true }), { x: x + 0.3, y: y + 0.35, w: cw - 1.65, h: 0.7, valign: "middle", margin: 0, isTextBox: true });
      s.addText(R(items[i][1], { fontSize: 17 }), { x: x + 0.3, y: y + 1.2, w: cw - 0.6, h: 0.95, valign: "top", margin: 0, isTextBox: true });
    }
  }
  s.addNotes("اعرض للمدير مجلد إحدى الجلسات مباشرة: العرض، الخطة، الأمثلة، والواجب مع الحل.");

  // 13) المتطلبات
  s = content("التنفيذ", "المتطلبات من المركز");
  {
    const gap = 0.4, cw = (CW - gap) / 2;
    const cols = [
      ["التجهيزات", "FaDesktop", ["قاعة حواسيب: جهاز لكل متدرب (4GB رام على الأقل)", "شاشة عرض (Projector) وسبورة", "اتصال إنترنت مستقر (ضروري في الجلسات 7 و 22 و 23)", "شهادات إتمام للمتدربين"]],
      ["البرامج (مجانية بالكامل)", "FaDownload", ["Visual Studio Code + إضافة Live Server", "متصفح Google Chrome", "Git (للجلسة 23)", "حساب GitHub مجاني لكل متدرب"]],
    ];
    for (let i = 0; i < 2; i++) {
      const x = i === 0 ? W - M - cw : M;
      box(s, x, TOP + 0.2, cw, 3.9);
      await circle(s, cols[i][1], x + cw - 1.15, TOP + 0.5, 0.8, C.accent2);
      s.addText(R(cols[i][0], { fontSize: 22, bold: true }), { x: x + 0.3, y: TOP + 0.55, w: cw - 1.65, h: 0.7, valign: "middle", margin: 0, isTextBox: true });
      s.addText(bulletRuns(cols[i][2], C, { fontSize: 18, space: 12 }), { x: x + 0.3, y: TOP + 1.6, w: cw - 0.6, h: 3.4, valign: "top", margin: 0, isTextBox: true });
    }
  }
  s.addNotes("لا توجد أي تكلفة برمجيات: كل الأدوات مجانية ومفتوحة.");

  // 14) الختام
  s = pres.addSlide({ masterName: "DARK", sectionTitle: "التنفيذ" });
  s.addText("الخطوات التالية", { placeholder: "kicker", rtlMode: true });
  s.addText("جاهزون للبدء", { placeholder: "title", rtlMode: true });
  s.addText(bulletRuns(["اعتماد البرنامج والجدول الزمني من الإدارة", "تحديد موعد البدء وأيام الجلسات", "فتح التسجيل والإعلان عن الدورة", "تجهيز القاعة والبرامج قبل الجلسة الأولى"], C, { fontSize: 20, color: C.background1, numbered: true, space: 10 }), { x: 4.4, y: 3.2, w: 8.33, h: 2.8, valign: "top", margin: 0, isTextBox: true });
  await circle(s, "FaRocket", 1.0, 2.1, 2.7, C.accent4);
  s.addNotes("اختم بطلب واضح: اعتماد البرنامج وتحديد موعد البدء. اترك وقتًا لأسئلة المدير.");

  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log("✓", OUT);
})().catch((e) => { console.error(e); process.exit(1); });

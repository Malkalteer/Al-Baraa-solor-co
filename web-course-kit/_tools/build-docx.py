"""يحوّل ROADMAP.md إلى خطة-الدورة.docx باتجاه من اليمين لليسار.
الاستخدام: python3 build-docx.py   (يتطلب pandoc و python-docx)
"""
import subprocess, pathlib
from docx import Document
from docx.shared import Pt, RGBColor
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC, OUT = ROOT / "ROADMAP.md", ROOT / "خطة-الدورة.docx"

# المخطط النصي (ASCII) لا يظهر جيدًا في مستند RTL، فنستبدله بجدول أسبوعي
WEEKS = """| الأسبوع | الجلسات | الوحدة | المحطة |
|---|---|---|---|
| 1 | 1 – 3 | HTML | — |
| 2 | 4 – 6 | HTML ← CSS | المشروع المصغّر الأول (الجلسة 5) |
| 3 | 7 – 9 | CSS | — |
| 4 | 10 – 12 | CSS | — |
| 5 | 13 – 15 | CSS ← JavaScript | المشروع المصغّر الثاني (الجلسة 13) |
| 6 | 16 – 18 | JavaScript | — |
| 7 | 19 – 21 | JavaScript | — |
| 8 | 22 – 24 | JavaScript ← المشروع النهائي | عرض المشاريع والتخرج (الجلسة 24) |
"""
md = SRC.read_text(encoding="utf-8")
head, sep, rest = md.partition("## المسار العام")
if sep:
    a = rest.index("```"); b = rest.index("```", a + 3) + 3
    md = head + sep + rest[:a] + WEEKS + rest[b:]
subprocess.run(["pandoc", "-f", "gfm", "-o", str(OUT), "-M", "lang=ar-SA"], input=md.encode("utf-8"), check=True)
doc = Document(str(OUT))

def set_el(parent, tag, **attrs):
    el = parent.find(qn(tag))
    if el is None:
        el = OxmlElement(tag)
        parent.append(el)
    for k, v in attrs.items():
        el.set(qn(k), v)
    return el

# الخطوط والألوان على مستوى الأنماط
for st in doc.styles:
    if st.type != 1:  # paragraph styles only
        continue
    code = st.name in ("Source Code",) or "Verbatim" in st.name
    rpr = st.element.get_or_add_rPr()
    fonts = set_el(rpr, "w:rFonts")
    face = "Courier New" if code else "Arial"
    for a in ("w:ascii", "w:hAnsi", "w:cs", "w:eastAsia"):
        fonts.set(qn(a), face)
    if st.name.startswith("Heading"):
        st.font.color.rgb = RGBColor(0x1A, 0x1C, 0x33)
        set_el(rpr, "w:bCs")
    if not code:
        ppr = st.element.get_or_add_pPr()
        set_el(ppr, "w:bidi")
        if st.name.startswith(("Heading", "Title")):
            set_el(ppr, "w:jc", **{"w:val": "right"})

def rtl_paragraph(p, code=False):
    ppr = p._p.get_or_add_pPr()
    if code:
        return
    set_el(ppr, "w:bidi")
    for r in p.runs:
        rpr = r._r.get_or_add_rPr()
        set_el(rpr, "w:rtl")
        sz = rpr.find(qn("w:sz"))
        if sz is not None:
            set_el(rpr, "w:szCs", **{"w:val": sz.get(qn("w:val"))})

def is_code(p):
    return p.style is not None and ("Source Code" in p.style.name or "Verbatim" in p.style.name)

for p in doc.paragraphs:
    rtl_paragraph(p, is_code(p))

from docx.shared import Mm
for sec in doc.sections:  # A4 بهوامش 2 سم
    sec.page_width, sec.page_height = Mm(210), Mm(297)
    sec.left_margin = sec.right_margin = sec.top_margin = sec.bottom_margin = Mm(20)
sec0 = doc.sections[0]
text_w = int((sec0.page_width - sec0.left_margin - sec0.right_margin) / 635)  # EMU → twips
for t in doc.tables:
    tblPr = t._tbl.tblPr
    set_el(tblPr, "w:tblW", **{"w:w": "5000", "w:type": "pct"})
    cols = t._tbl.tblGrid.findall(qn("w:gridCol"))
    header = [c.text.strip() for c in t.rows[0].cells]
    ratios = {"الجلسة": 0.7, "الأسبوع": 0.7, "الوزن": 0.6, "أبرز المحاور": 2.6}
    weights = [ratios.get(h, 1.4) for h in header]
    for c, wgt in zip(cols, weights):
        c.set(qn("w:w"), str(int(wgt * text_w / sum(weights))))
    for row in t.rows:
        for cell, wgt in zip(row.cells, weights):
            set_el(cell._tc.get_or_add_tcPr(), "w:tcW", **{"w:w": str(int(wgt * text_w / sum(weights))), "w:type": "dxa"})
    set_el(tblPr, "w:bidiVisual")
    borders = set_el(tblPr, "w:tblBorders")
    for side in ("top", "left", "bottom", "right", "insideH", "insideV"):
        set_el(borders, f"w:{side}", **{"w:val": "single", "w:sz": "4", "w:color": "C9CCDA"})
    for ri, row in enumerate(t.rows):
        for cell in row.cells:
            if ri == 0:
                tcPr = cell._tc.get_or_add_tcPr()
                set_el(tcPr, "w:shd", **{"w:val": "clear", "w:color": "auto", "w:fill": "1A1C33"})
            for p in cell.paragraphs:
                rtl_paragraph(p)
                set_el(p._p.get_or_add_pPr(), "w:jc", **{"w:val": "right"})
                if ri == 0:
                    for r in p.runs:
                        r.font.bold = True
                        r.font.color.rgb = RGBColor(0xFF, 0xFF, 0xFF)

# اتجاه الأقسام
for sec in doc.sections:
    set_el(sec._sectPr, "w:bidi")

doc.core_properties.title = "خطة دورة تطوير واجهات الويب"
doc.core_properties.language = "ar-SA"
doc.save(str(OUT))
print("✓", OUT)

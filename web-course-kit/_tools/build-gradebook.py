"""ينشئ سجل-الدرجات.xlsx: الحضور، الواجبات، المشاريع، والنتيجة النهائية بمعادلات تلقائية.
الاستخدام: python3 build-gradebook.py
"""
import pathlib
from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.formatting.rule import CellIsRule, FormulaRule
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.utils import get_column_letter as L

OUT = pathlib.Path(__file__).resolve().parent.parent / "سجل-الدرجات.xlsx"
N = 25                      # عدد صفوف المتدربين
FIRST = 5                   # أول صف بيانات (الصف 5 = المثال)
LAST = FIRST + N            # صف المثال + 25 متدربًا
HW_SESSIONS = [1, 2, 3, 4, 6, 7, 8, 9, 10, 11, 12, 14, 15, 16, 17, 18, 19, 20, 21, 22]

F = "Arial"
DARK, LIGHT, INPUT = "1A1C33", "F1F3F9", "FFF6D5"
thin = Side(style="thin", color="C9CCDA")
BORDER = Border(left=thin, right=thin, top=thin, bottom=thin)
CENTER = Alignment(horizontal="center", vertical="center", wrap_text=True)
RIGHT = Alignment(horizontal="right", vertical="center", wrap_text=True)

wb = Workbook()


def sheet(title, heading, sub, first=False):
    ws = wb.active if first else wb.create_sheet()
    ws.title = title
    ws.sheet_view.rightToLeft = True
    ws["A1"] = heading
    ws["A1"].font = Font(name=F, size=16, bold=True, color=DARK)
    ws["A2"] = sub
    ws["A2"].font = Font(name=F, size=10, italic=True, color="4A4E6B")
    return ws


def header(ws, row, labels, fills=None):
    for i, lab in enumerate(labels, 1):
        c = ws.cell(row=row, column=i, value=lab)
        c.font = Font(name=F, bold=True, color="FFFFFF")
        c.fill = PatternFill("solid", fgColor=(fills[i - 1] if fills else DARK))
        c.alignment = CENTER
        c.border = BORDER
    ws.row_dimensions[row].height = 32


def body(ws, r, c, value=None, inp=False, fmt=None, bold=False):
    cell = ws.cell(row=r, column=c)
    if value is not None:
        cell.value = value
    cell.font = Font(name=F, bold=bold, italic=(r == FIRST), color=("7A7E99" if r == FIRST and not inp else "000000"))
    cell.border = BORDER
    cell.alignment = CENTER if c != 2 else RIGHT
    if inp:
        cell.fill = PatternFill("solid", fgColor=INPUT)
    elif r % 2 == 0:
        cell.fill = PatternFill("solid", fgColor=LIGHT)
    if fmt:
        cell.number_format = fmt
    return cell


def name_cols(ws):
    for r in range(FIRST, LAST + 1):
        body(ws, r, 1, r - FIRST if r > FIRST else "مثال")
        body(ws, r, 2, f"=IF('المتدربون'!B{r}=\"\",\"\",'المتدربون'!B{r})")
    ws.column_dimensions["A"].width = 6
    ws.column_dimensions["B"].width = 26
    ws.freeze_panes = ws.cell(row=FIRST, column=3)


# ---------- التعليمات ----------
ws = sheet("التعليمات", "سجل درجات دورة تطوير واجهات الويب", "HTML · CSS · JavaScript — 24 جلسة", first=True)
lines = [
    ("طريقة الاستخدام", None),
    ("1", "اكتب أسماء المتدربين مرة واحدة في ورقة «المتدربون»، فتظهر تلقائيًا في كل الأوراق."),
    ("2", "الخلايا الصفراء فقط هي خلايا الإدخال. الخلايا البيضاء والرمادية معادلات لا تُعدَّل."),
    ("3", "الحضور: اكتب 1 للحاضر و 0 للغائب. اترك الخلية فارغة إذا لم تُعقد الجلسة بعد."),
    ("4", "الواجبات: كل واجب من 10 درجات. الواجب غير المسلَّم يُترك فارغًا (يُحسب صفرًا)."),
    ("5", "المشاريع: المصغّر الأول (الجلسة 5) من 20، المصغّر الثاني (الجلسة 13) من 20، النهائي: 22 للمشروع + 8 للعرض."),
    ("6", "ورقة «النتيجة النهائية» تحسب كل شيء تلقائيًا. الأوزان وشروط الشهادة قابلة للتعديل في ورقة «الإعدادات»."),
    ("7", "الصف الأول في كل ورقة (المكتوب بخط مائل رمادي) مثال توضيحي: امسح بياناته من ورقة «المتدربون» والأوراق الصفراء قبل الاستخدام."),
    ("", ""),
    ("توزيع الدرجة (100)", None),
    ("10", "الحضور والمشاركة = نسبة الحضور × 10"),
    ("40", "الواجبات = مجموع الواجبات العشرين (من 200) ÷ 200 × 40"),
    ("20", "المشروعان المصغّران = مجموعهما (من 40) ÷ 40 × 20"),
    ("30", "المشروع النهائي = المشروع (22) + العرض (8)"),
]
r = 4
for a, b in lines:
    ws.cell(row=r, column=1, value=a).font = Font(name=F, bold=True, size=12 if b is None else 11, color=DARK)
    if b:
        ws.cell(row=r, column=2, value=b).font = Font(name=F, size=11)
        ws.cell(row=r, column=1).alignment = CENTER
    r += 1
ws.cell(row=r + 1, column=1, value="").fill = PatternFill("solid", fgColor=INPUT)
ws.cell(row=r + 1, column=1).border = BORDER
ws.cell(row=r + 1, column=2, value="← الخلايا بهذا اللون خلايا إدخال").font = Font(name=F, size=11)
ws.column_dimensions["A"].width = 20
ws.column_dimensions["B"].width = 110

# ---------- الإعدادات ----------
ws = sheet("الإعدادات", "الأوزان وشروط الشهادة", "عدّل القيم الصفراء فقط؛ كل المعادلات تقرأ منها")
header(ws, 4, ["البند", "القيمة", "ملاحظة"])
settings = [
    ("وزن الحضور", 10, "من 100"),
    ("وزن الواجبات", 40, "من 100"),
    ("وزن المشروعين المصغّرين", 20, "من 100"),
    ("وزن المشروع النهائي", 30, "من 100 (22 مشروع + 8 عرض)"),
    ("الحد الأدنى للنجاح", 60, "درجة من 100"),
    ("الحد الأدنى لنسبة الحضور", 0.8, "شرط للحصول على الشهادة"),
    ("مجموع الأوزان (للتحقق)", "=SUM(B5:B8)", "يجب أن يساوي 100"),
]
for i, (k, v, note) in enumerate(settings):
    rr = 5 + i
    body(ws, rr, 1, k).alignment = RIGHT
    body(ws, rr, 2, v, inp=not str(v).startswith("="), fmt="0%" if rr == 10 else "0")
    body(ws, rr, 3, note).alignment = RIGHT
ws.column_dimensions["A"].width = 30
ws.column_dimensions["B"].width = 12
ws.column_dimensions["C"].width = 32
S_ATT, S_HW, S_MINI, S_FIN, S_PASS, S_MINATT = (f"'الإعدادات'!$B${i}" for i in range(5, 11))

# ---------- المتدربون ----------
ws = sheet("المتدربون", "قائمة المتدربين", "اكتب الأسماء هنا مرة واحدة")
header(ws, 4, ["#", "اسم المتدرب", "رقم الهاتف", "البريد الإلكتروني", "رابط GitHub", "ملاحظات"])
example = ["مثال: سارة أحمد (احذف هذا الصف)", "0991234567", "sara@example.com", "github.com/sara-dev", "متفاعلة، تحتاج تشجيعًا على العرض"]
for rr in range(FIRST, LAST + 1):
    body(ws, rr, 1, rr - FIRST if rr > FIRST else "مثال")
    for c in range(2, 7):
        body(ws, rr, c, example[c - 2] if rr == FIRST else None, inp=True).alignment = RIGHT
for col, w in zip("ABCDEF", [6, 32, 16, 26, 28, 36]):
    ws.column_dimensions[col].width = w
ws.freeze_panes = "C5"

# ---------- الحضور ----------
ws = sheet("الحضور", "سجل الحضور", "1 = حاضر · 0 = غائب · فارغ = لم تُعقد الجلسة بعد")
labels = ["#", "اسم المتدرب"] + [f"ج{i}" for i in range(1, 25)] + ["حضر", "عُقدت", "النسبة"]
header(ws, 4, labels)
dv = DataValidation(type="whole", operator="between", formula1="0", formula2="1", allow_blank=True,
                    error="اكتب 1 للحاضر أو 0 للغائب", errorTitle="قيمة غير صحيحة", showErrorMessage=True)
ws.add_data_validation(dv)
ex_att = [1, 1, 0, 1, 1, 1]  # المثال: 6 جلسات عُقدت حتى الآن
name_cols(ws)
for rr in range(FIRST, LAST + 1):
    for c in range(3, 27):
        body(ws, rr, c, ex_att[c - 3] if rr == FIRST and c - 3 < len(ex_att) else None, inp=True)
    dv.add(f"C{rr}:Z{rr}")
    body(ws, rr, 27, f'=IF($B{rr}="","",SUM(C{rr}:Z{rr}))')
    body(ws, rr, 28, f'=IF($B{rr}="","",COUNT(C{rr}:Z{rr}))')
    body(ws, rr, 29, f'=IF(OR($B{rr}="",AB{rr}=0),"",AA{rr}/AB{rr})', fmt="0%", bold=True)
for c in range(3, 27):
    ws.column_dimensions[L(c)].width = 5
for c in (27, 28, 29):
    ws.column_dimensions[L(c)].width = 9
ws.conditional_formatting.add(f"AC{FIRST}:AC{LAST}", FormulaRule(formula=[f'AND(AC{FIRST}<>"",AC{FIRST}<{S_MINATT})'], font=Font(color="C0392B", bold=True), fill=PatternFill("solid", fgColor="FDE2E0")))

# ---------- الواجبات ----------
ws = sheet("الواجبات", "درجات الواجبات", "كل واجب من 10 · الواجب غير المسلَّم يُترك فارغًا")
labels = ["#", "اسم المتدرب"] + [f"واجب ج{n}" for n in HW_SESSIONS] + ["المجموع (200)", "المعدل (10)"]
header(ws, 4, labels)
dv = DataValidation(type="decimal", operator="between", formula1="0", formula2="10", allow_blank=True,
                    error="الدرجة بين 0 و 10", errorTitle="قيمة غير صحيحة", showErrorMessage=True)
ws.add_data_validation(dv)
ex_hw = [9, 8.5, 10, 7, 9]
name_cols(ws)
last_hw = 2 + len(HW_SESSIONS)  # العمود 22 = V
for rr in range(FIRST, LAST + 1):
    for c in range(3, last_hw + 1):
        body(ws, rr, c, ex_hw[c - 3] if rr == FIRST and c - 3 < len(ex_hw) else None, inp=True, fmt="0.0")
    dv.add(f"C{rr}:{L(last_hw)}{rr}")
    body(ws, rr, last_hw + 1, f'=IF($B{rr}="","",SUM(C{rr}:{L(last_hw)}{rr}))', fmt="0.0", bold=True)
    body(ws, rr, last_hw + 2, f'=IF(OR($B{rr}="",COUNT(C{rr}:{L(last_hw)}{rr})=0),"",AVERAGE(C{rr}:{L(last_hw)}{rr}))', fmt="0.0")
for c in range(3, last_hw + 1):
    ws.column_dimensions[L(c)].width = 7.5
ws.column_dimensions[L(last_hw + 1)].width = 12
ws.column_dimensions[L(last_hw + 2)].width = 11
HW_TOTAL = L(last_hw + 1)

# ---------- المشاريع ----------
ws = sheet("المشاريع", "درجات المشاريع", "حسب معايير التقييم في ملفات الواجبات و final-project/README.md")
header(ws, 4, ["#", "اسم المتدرب", "المصغّر الأول\nالملف الشخصي (20)", "المصغّر الثاني\nصفحة الهبوط (20)", "النهائي:\nالمشروع (22)", "النهائي:\nالعرض (8)", "رابط المشروع المنشور"])
maxes = {3: 20, 4: 20, 5: 22, 6: 8}
name_cols(ws)
ex_pr = {3: 18, 4: 17, 5: None, 6: None, 7: "sara-dev.github.io/profile"}
for c, mx in maxes.items():
    d = DataValidation(type="decimal", operator="between", formula1="0", formula2=str(mx), allow_blank=True,
                       error=f"الدرجة بين 0 و {mx}", errorTitle="قيمة غير صحيحة", showErrorMessage=True)
    ws.add_data_validation(d)
    d.add(f"{L(c)}{FIRST}:{L(c)}{LAST}")
for rr in range(FIRST, LAST + 1):
    for c in range(3, 8):
        body(ws, rr, c, ex_pr[c] if rr == FIRST else None, inp=True, fmt="0.0" if c < 7 else None)
for c in range(3, 7):
    ws.column_dimensions[L(c)].width = 16
ws.column_dimensions["G"].width = 32
ws.row_dimensions[4].height = 46

# ---------- النتيجة النهائية ----------
ws = sheet("النتيجة النهائية", "النتيجة النهائية والشهادة", "تُحسب تلقائيًا — لا تعدّل هذه الورقة")
header(ws, 4, ["#", "اسم المتدرب", "الحضور", "الواجبات", "المشروعان\nالمصغّران", "المشروع\nالنهائي", "المجموع\n(100)", "التقدير", "الشهادة"],
       fills=[DARK, DARK, "E44D26", "2965F1", "7C3AED", "12A37A", DARK, DARK, DARK])
name_cols(ws)
for rr in range(FIRST, LAST + 1):
    blank = f'$B{rr}=""'
    body(ws, rr, 3, f"=IF({blank},\"\",IF('الحضور'!AC{rr}=\"\",0,'الحضور'!AC{rr})*{S_ATT})", fmt="0.0")
    body(ws, rr, 4, f"=IF({blank},\"\",N('الواجبات'!{HW_TOTAL}{rr})/200*{S_HW})", fmt="0.0")
    body(ws, rr, 5, f"=IF({blank},\"\",(N('المشاريع'!C{rr})+N('المشاريع'!D{rr}))/40*{S_MINI})", fmt="0.0")
    body(ws, rr, 6, f"=IF({blank},\"\",(N('المشاريع'!E{rr})+N('المشاريع'!F{rr}))/30*{S_FIN})", fmt="0.0")
    body(ws, rr, 7, f'=IF({blank},"",SUM(C{rr}:F{rr}))', fmt="0.0", bold=True)
    body(ws, rr, 8, f'=IF({blank},"",IF(G{rr}>=90,"ممتاز",IF(G{rr}>=80,"جيد جدًا",IF(G{rr}>=70,"جيد",IF(G{rr}>={S_PASS},"مقبول","غير مجتاز")))))')
    body(ws, rr, 9, f"=IF({blank},\"\",IF(AND(G{rr}>={S_PASS},N('الحضور'!AC{rr})>={S_MINATT},N('المشاريع'!E{rr})>0),\"مستحق\",\"غير مستحق\"))", bold=True)
for col, w in zip("CDEFGHI", [10, 10, 12, 11, 11, 12, 14]):
    ws.column_dimensions[col].width = w
ws.row_dimensions[4].height = 40
rng = f"I{FIRST}:I{LAST}"
ws.conditional_formatting.add(rng, CellIsRule(operator="equal", formula=['"مستحق"'], font=Font(color="0E7A5B", bold=True), fill=PatternFill("solid", fgColor="DDF5EC")))
ws.conditional_formatting.add(rng, CellIsRule(operator="equal", formula=['"غير مستحق"'], font=Font(color="C0392B", bold=True), fill=PatternFill("solid", fgColor="FDE2E0")))
# ملخص الدفعة
sr = LAST + 2
summary = [
    ("عدد المتدربين", f'=COUNTIF(B{FIRST + 1}:B{LAST},"?*")', "0"),
    ("متوسط الدرجة", f'=IFERROR(AVERAGE(G{FIRST + 1}:G{LAST}),"")', "0.0"),
    ("المستحقون للشهادة", f'=COUNTIF(I{FIRST + 1}:I{LAST},"مستحق")', "0"),
]
for i, (k, f, fmt) in enumerate(summary):
    c = ws.cell(row=sr + i, column=2, value=k)
    c.font = Font(name=F, bold=True, color=DARK)
    c.alignment = RIGHT
    v = ws.cell(row=sr + i, column=3, value=f)
    v.font = Font(name=F, bold=True)
    v.number_format = fmt
    v.alignment = CENTER
    v.border = BORDER
ws.cell(row=sr + 3, column=2, value="الملخص لا يشمل صف المثال.").font = Font(name=F, size=9, italic=True, color="4A4E6B")

for w in wb.worksheets:
    w.sheet_properties.tabColor = {"الحضور": "E44D26", "الواجبات": "2965F1", "المشاريع": "7C3AED", "النتيجة النهائية": "12A37A"}.get(w.title, DARK)
wb.active = 0
wb.save(OUT)
print("✓", OUT)

# Builds downloads/Full-Signal-Weekly-Time-Tracker.xlsx (CCB-19). Script as given in the brief,
# unchanged except the output folder: this site serves files from the repo root, not public/.
# Run from the repo root:  python scripts/build_time_tracker.py   (needs: pip install openpyxl)
# The 2026-12-02 file was generated with a line-for-line Node port of this script
# (Python was not installed on the build machine); the two produce the same workbook.
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.worksheet.datavalidation import DataValidation
import datetime as dt, os

INK="14141A"; CRIMSON="D01F4E"; MAGENTA="A01F8E"; VIOLET="5F22C0"; GRAY="84848F"; FIELD="F2F2F5"; HAIR="E7E7ED"; YELLOW="FFF4CC"
F="Arial"
thin=Side(style="thin",color=HAIR); box=Border(left=thin,right=thin,top=thin,bottom=thin)
def fill(c): return PatternFill("solid",fgColor=c)

wb=Workbook()

# Start here
s=wb.active; s.title="Start here"
s.sheet_view.showGridLines=False
s.column_dimensions["A"].width=3; s.column_dimensions["B"].width=100
for r in range(1,4):
    for c in "AB": s[f"{c}{r}"].fill=fill(INK)
s["B2"]="FULL SIGNAL"; s["B2"].font=Font(name=F,size=16,bold=True,color="FFFFFF")
s["B3"]="An AI advisory firm  ·  See clearly. Move faster."; s["B3"].font=Font(name=F,size=10,color="F63C6C",bold=True)
s.row_dimensions[2].height=26
for c in "AB": s[f"{c}4"].fill=fill(MAGENTA)
s.row_dimensions[4].height=5
rows=[
 ("Weekly Time Tracker",Font(name=F,size=20,bold=True,color=INK)),
 ("Find out where your week actually goes. Track one normal week, then let the summary show you which repeat tasks are costing you the most.",Font(name=F,size=11,color=INK)),
 ("",None),
 ("HOW TO USE IT",Font(name=F,size=10,bold=True,color=CRIMSON)),
 ("1.  Pick one normal week. Everyone who wants to take part fills in their own copy.",Font(name=F,size=11,color=INK)),
 ("2.  On the Time log tab, add a row each time you switch tasks: date, start, end, what you did. Hours fill in on their own.",Font(name=F,size=11,color=INK)),
 ("3.  Pick a category, mark whether the task repeats every week, and whether you'd keep it, hand it to someone, or have it automated.",Font(name=F,size=11,color=INK)),
 ("4.  At the end of the week, put what an hour of your time is worth on the Weekly summary tab. It totals the hours and the cost.",Font(name=F,size=11,color=INK)),
 ("5.  Want a written read of your week? Copy the prompt below into Claude or ChatGPT and attach this file.",Font(name=F,size=11,color=INK)),
 ("",None),
 ("WHICH CELLS TO FILL IN",Font(name=F,size=10,bold=True,color=CRIMSON)),
 ("Yellow cells are yours to fill in. Everything else calculates on its own. Row 5 of the Time log is an example: type over it or delete it.",Font(name=F,size=11,color=INK)),
 ("",None),
 ("PROMPT FOR CLAUDE OR CHATGPT",Font(name=F,size=10,bold=True,color=CRIMSON)),
]
r=6
for text,font in rows:
    s[f"B{r}"]=text
    if font: s[f"B{r}"].font=font
    s[f"B{r}"].alignment=Alignment(wrap_text=True,vertical="top")
    r+=1
prompt=("I've attached my time log for the past week. Please:\n"
"1. Total my hours per task and per category, as a table sorted from most to fewest hours.\n"
"2. List the tasks I repeated, and how many hours they took in total.\n"
"3. Show my top five tasks by hours.\n"
"4. For each task I marked Automate or Delegate, tell me how many hours a week it would free up.\n"
"5. Finish with the three changes that would give me back the most hours, and what that time is worth at the hourly value on the Weekly summary tab.")
s[f"B{r}"]=prompt; s[f"B{r}"].font=Font(name="Courier New",size=10,color=INK)
s[f"B{r}"].fill=fill(FIELD); s[f"B{r}"].alignment=Alignment(wrap_text=True,vertical="top"); s[f"B{r}"].border=box
s.row_dimensions[r].height=120
r+=2
s[f"B{r}"]="Found more hours than you expected? We sit down for 45 minutes, map where your week goes, and show you how to get at least five hours a week back. fullsignaladvisory.com"
s[f"B{r}"].font=Font(name=F,size=11,bold=True,color=VIOLET); s[f"B{r}"].alignment=Alignment(wrap_text=True)
for rr in (7,10,11,12,13,14,17): s.row_dimensions[rr].height=30

# Time log
CATS=["Client work","Sales and follow-up","Email and messages","Invoicing and billing","Admin and paperwork","Scheduling","Reporting","Meetings","Marketing","Hiring and training","Other"]
t=wb.create_sheet("Time log"); t.sheet_view.showGridLines=False
t["A1"]="Time log"; t["A1"].font=Font(name=F,size=18,bold=True,color=INK)
t["A2"]="One row each time you switch tasks. Fill in the yellow columns; Hours calculates on its own."
t["A2"].font=Font(name=F,size=10,color=GRAY)
heads=["Date","Start","End","Hours","Task (what you did)","Category","Repeats every week?","Keep, delegate or automate?","Notes"]
widths=[15,10,10,9,40,22,20,26,32]  # Date widened from 13 (CCB-19): 13 showed ##### for "Mon 12/7/2026"
for i,(h,w) in enumerate(zip(heads,widths),start=1):
    c=t.cell(row=4,column=i,value=h)
    c.font=Font(name=F,size=10,bold=True,color="FFFFFF"); c.fill=fill(INK)
    c.alignment=Alignment(horizontal="center",vertical="center",wrap_text=True); c.border=box
    t.column_dimensions[c.column_letter].width=w
t.row_dimensions[4].height=32
N=300; last=4+N
for r in range(5,last+1):
    for col in range(1,10):
        c=t.cell(row=r,column=col); c.border=box; c.font=Font(name=F,size=10,color=INK)
        if col!=4: c.fill=fill(YELLOW)
    t.cell(row=r,column=1).number_format="ddd m/d/yyyy"
    t.cell(row=r,column=2).number_format="h:mm AM/PM"
    t.cell(row=r,column=3).number_format="h:mm AM/PM"
    h=t.cell(row=r,column=4,value=f'=IF(AND(B{r}<>"",C{r}<>""),ROUND(MOD(C{r}-B{r},1)*24,2),"")')
    h.number_format="0.00"; h.alignment=Alignment(horizontal="center")
t["A5"]=dt.date(2026,12,7); t["B5"]=dt.time(8,0); t["C5"]=dt.time(8,45)
t["E5"]="Chasing overdue invoices"; t["F5"]="Invoicing and billing"; t["G5"]="Yes"; t["H5"]="Automate"
t["I5"]="Example row: type over it or delete it"
for col in range(1,10): t.cell(row=5,column=col).font=Font(name=F,size=10,italic=True,color=GRAY)
dv1=DataValidation(type="list",formula1='"'+",".join(CATS)+'"',allow_blank=True); dv1.add(f"F5:F{last}")
dv2=DataValidation(type="list",formula1='"Yes,No"',allow_blank=True); dv2.add(f"G5:G{last}")
dv3=DataValidation(type="list",formula1='"Keep,Delegate,Automate"',allow_blank=True); dv3.add(f"H5:H{last}")
for d in (dv1,dv2,dv3): t.add_data_validation(d)
t.freeze_panes="A5"

# Weekly summary
w=wb.create_sheet("Weekly summary"); w.sheet_view.showGridLines=False
w.column_dimensions["A"].width=34; w.column_dimensions["B"].width=16; w.column_dimensions["C"].width=18; w.column_dimensions["D"].width=50
w["A1"]="Weekly summary"; w["A1"].font=Font(name=F,size=18,bold=True,color=INK)
w["A2"]="Everything here calculates from the Time log. Only the yellow cell is yours to fill in."; w["A2"].font=Font(name=F,size=10,color=GRAY)
w["A4"]="What an hour of your time is worth ($)"; w["A4"].font=Font(name=F,size=11,bold=True,color=INK)
w["B4"]=100; w["B4"].number_format='$#,##0'; w["B4"].fill=fill(YELLOW); w["B4"].border=box
w["B4"].font=Font(name=F,size=11,bold=True,color="0000FF")
w["D4"]="Example value. Use your billing rate, or what you'd pay to replace yourself."; w["D4"].font=Font(name=F,size=9,italic=True,color=GRAY)
L="'Time log'!"
kp=[("Total hours tracked",f'=SUM({L}$D$5:$D${last})',"0.0"),
("Hours on tasks that repeat every week",f'=SUMIFS({L}$D$5:$D${last},{L}$G$5:$G${last},"Yes")',"0.0"),
("Hours you could delegate",f'=SUMIFS({L}$D$5:$D${last},{L}$H$5:$H${last},"Delegate")',"0.0"),
("Hours you could automate",f'=SUMIFS({L}$D$5:$D${last},{L}$H$5:$H${last},"Automate")',"0.0"),
("Weekly cost of the repeat work",'=B7*B4','$#,##0'),
("Yearly cost of the repeat work (50 weeks)",'=B10*50','$#,##0')]
for i,(lab,f,fmt) in enumerate(kp,start=6):
    w[f"A{i}"]=lab; w[f"A{i}"].font=Font(name=F,size=11,color=INK); w[f"A{i}"].border=box
    w[f"B{i}"]=f; w[f"B{i}"].number_format=fmt; w[f"B{i}"].border=box
    w[f"B{i}"].font=Font(name=F,size=11,bold=True,color=INK)
for i in (10,11):
    w[f"A{i}"].font=Font(name=F,size=11,bold=True,color="FFFFFF"); w[f"A{i}"].fill=fill(CRIMSON if i==10 else VIOLET)
    w[f"B{i}"].font=Font(name=F,size=12,bold=True,color="FFFFFF"); w[f"B{i}"].fill=fill(CRIMSON if i==10 else VIOLET)
w["D11"]="50 working weeks a year is an assumption; change it in the formula if your year is different."
w["D11"].font=Font(name=F,size=9,italic=True,color=GRAY)
w["A13"]="HOURS BY CATEGORY"; w["A13"].font=Font(name=F,size=10,bold=True,color=CRIMSON)
for col,h in zip("ABC",["Category","Hours","Share of the week"]):
    c=w[f"{col}14"]; c.value=h; c.font=Font(name=F,size=10,bold=True,color="FFFFFF"); c.fill=fill(INK); c.border=box
    c.alignment=Alignment(horizontal="center")
for i,cat in enumerate(CATS,start=15):
    w[f"A{i}"]=cat; w[f"A{i}"].font=Font(name=F,size=10,color=INK); w[f"A{i}"].border=box
    w[f"B{i}"]=f'=SUMIFS({L}$D$5:$D${last},{L}$F$5:$F${last},A{i})'; w[f"B{i}"].number_format="0.0"; w[f"B{i}"].border=box
    w[f"C{i}"]=f'=IF($B$6=0,0,B{i}/$B$6)'; w[f"C{i}"].number_format="0.0%;-0.0%;-"; w[f"C{i}"].border=box
    for col in "BC": w[f"{col}{i}"].font=Font(name=F,size=10,color=INK)
    if i%2==0:
        for col in "ABC": w[f"{col}{i}"].fill=fill(FIELD)
end=14+len(CATS)
w[f"A{end+1}"]="Total"; w[f"B{end+1}"]=f"=SUM(B15:B{end})"; w[f"C{end+1}"]=f"=IF($B$6=0,0,B{end+1}/$B$6)"
for col in "ABC":
    c=w[f"{col}{end+1}"]; c.font=Font(name=F,size=10,bold=True,color=INK); c.border=box
w[f"B{end+1}"].number_format="0.0"; w[f"C{end+1}"].number_format="0.0%;-0.0%;-"
w[f"A{end+3}"]="Note: the example row on the Time log counts toward these totals until you delete or replace it."
w[f"A{end+3}"].font=Font(name=F,size=9,italic=True,color=GRAY)

os.makedirs("downloads",exist_ok=True)
wb.save("downloads/Full-Signal-Weekly-Time-Tracker.xlsx")

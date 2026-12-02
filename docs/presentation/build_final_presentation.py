"""Build the editable 10-minute Skill Matrix presentation with stdlib OOXML.

Run: python docs/presentation/build_final_presentation.py
"""

from __future__ import annotations

from html import escape
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

OUT = Path(__file__).with_name("skill-matrix-final-presentation.pptx")
W, H = 13.333, 7.5
EMU = 914400

BLACK = "111111"
INDIGO = "333453"
MAGENTA = "CC0B79"
CYAN = "23C9D3"
LAVENDER = "8587CC"
GRAY = "62636C"
LIGHT = "F4F4F7"
BORDER = "D9D9E2"
WHITE = "FFFFFF"


def u(n: float) -> int:
    return round(n * EMU)


def xml(s: object) -> str:
    return escape(str(s), quote=True)


class Slide:
    def __init__(self, title: str, section: str, time: str, index: int):
        self.title = title
        self.section = section
        self.time = time
        self.index = index
        self.shapes: list[str] = []
        self.next_id = 2

    def rect(self, x, y, w, h, fill=WHITE, line=None, radius=False):
        sid = self.next_id
        self.next_id += 1
        geom = "roundRect" if radius else "rect"
        line_xml = (f'<a:ln w="10000"><a:solidFill><a:srgbClr val="{line}"/></a:solidFill></a:ln>'
                    if line else '<a:ln><a:noFill/></a:ln>')
        self.shapes.append(
            f'<p:sp><p:nvSpPr><p:cNvPr id="{sid}" name="Shape {sid}"/>'
            '<p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr>'
            f'<a:xfrm><a:off x="{u(x)}" y="{u(y)}"/><a:ext cx="{u(w)}" cy="{u(h)}"/></a:xfrm>'
            f'<a:prstGeom prst="{geom}"><a:avLst/></a:prstGeom>'
            f'<a:solidFill><a:srgbClr val="{fill}"/></a:solidFill>{line_xml}'
            '</p:spPr></p:sp>'
        )

    def text(self, x, y, w, h, content, size=18, color=BLACK, bold=False,
             align="l", valign="t", font="Arial", margin=0.0):
        sid = self.next_id
        self.next_id += 1
        lines = str(content).split("\n")
        paragraphs = []
        for line in lines:
            rpr = (f'<a:rPr lang="en-US" sz="{round(size * 100)}"'
                    + (' b="1"' if bold else '')
                    + f'><a:solidFill><a:srgbClr val="{color}"/></a:solidFill>'
                    + f'<a:latin typeface="{font}"/></a:rPr>')
            paragraphs.append(
                f'<a:p><a:pPr algn="{align}"/>'
                f'<a:r>{rpr}<a:t>{xml(line)}</a:t></a:r>'
                f'<a:endParaRPr lang="en-US" sz="{round(size * 100)}"/></a:p>'
            )
        self.shapes.append(
            f'<p:sp><p:nvSpPr><p:cNvPr id="{sid}" name="Text {sid}"/>'
            '<p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr><p:spPr>'
            f'<a:xfrm><a:off x="{u(x)}" y="{u(y)}"/><a:ext cx="{u(w)}" cy="{u(h)}"/></a:xfrm>'
            '<a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:noFill/><a:ln><a:noFill/></a:ln>'
            '</p:spPr>'
            f'<p:txBody><a:bodyPr wrap="square" anchor="{valign}" '
            f'lIns="{u(margin)}" tIns="{u(margin)}" rIns="{u(margin)}" bIns="{u(margin)}"/>'
            '<a:lstStyle/>' + ''.join(paragraphs) + '</p:txBody></p:sp>'
        )

    def base(self):
        self.rect(0, 0, W, H)
        self.text(.55, .25, 6.5, .25, f"{self.section.upper()}  /  {self.time}", 9, INDIGO, True)
        self.text(9.65, .25, 3.1, .25, "ENGINEERING / FINAL PRESENTATION", 8, BLACK, True, align="r")
        self.rect(.55, .63, 12.25, .035, MAGENTA)
        self.text(.55, .89, 12.1, .78, self.title, 31, BLACK, False)
        self.rect(.55, 7.15, 12.25, .012, BORDER)
        self.text(.55, 7.22, 9.5, .18, "SKILL MATRIX  •  LOCAL IMPLEMENTATION  •  02 DEC 2026", 7.5, GRAY)
        self.text(12.05, 7.2, .75, .23, f"{self.index:02d} / 10", 9, GRAY, align="r")

    def card(self, x, y, w, h, top, heading, body, accent=MAGENTA):
        self.rect(x, y, w, h, WHITE, BORDER)
        self.rect(x, y, w, .075, accent)
        self.text(x+.23, y+.25, w-.45, .28, top, 10, accent, True)
        self.text(x+.23, y+.67, w-.45, .64, heading, 20, BLACK, True)
        self.text(x+.23, y+1.45, w-.45, h-1.65, body, 13, GRAY)

    def finish(self) -> str:
        tree = (
            '<p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/>'
            '<p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm>'
            '<a:off x="0" y="0"/><a:ext cx="0" cy="0"/>'
            '<a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/>'
            '</a:xfrm></p:grpSpPr>'
        )
        return (
            '<p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" '
            'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" '
            'xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">'
            f'<p:cSld name="{xml(self.title)}"><p:spTree>{tree}{"".join(self.shapes)}</p:spTree></p:cSld>'
            '<p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>'
        )


slides: list[Slide] = []

s = Slide("From skills to staffing decisions", "The problem", "0:15", 1)
s.base()
s.text(.65, 1.95, 10.9, .62, "SKILL MATRIX  /  MODULE 03", 15, MAGENTA, True)
s.text(.65, 2.66, 11.6, 1.72, "A traceable workflow for\nworkforce demand", 40, BLACK, True)
s.text(.65, 5.1, 11.5, .7, "What we built, what we validated, and what remains for the business to decide.", 19, GRAY)
for i, (label, color) in enumerate([("PROBLEM", INDIGO), ("REQUIREMENTS", MAGENTA), ("DECISIONS", LAVENDER), ("WALKTHROUGH", CYAN), ("NEXT", GRAY)]):
    x = .65 + i*2.45
    s.rect(x, 6.25, 2.25, .065, color)
    s.text(x, 6.4, 2.2, .3, label, 9, color, True)
slides.append(s)

s = Slide("The staffing picture was fragmented", "The problem", "1:00", 2)
s.base()
s.card(.55, 2.0, 3.83, 3.58, "01 / INTAKE", "Requests arrive\nin different ways", "Email, conversations, and another Italian system create manual PMO entry.", INDIGO)
s.card(4.75, 2.0, 3.83, 3.58, "02 / SELECTION", "Evidence lives\nin separate places", "Skill records and workforce availability existed, but were not joined to each demand position.", MAGENTA)
s.card(8.96, 2.0, 3.83, 3.58, "03 / FOLLOW-UP", "Candidate outcomes\nneed a history", "CVs, interviews, feedback, and rejection reasons need to remain visible per worker and role.", CYAN)
s.rect(.55, 6.05, 12.24, .55, INDIGO)
s.text(.75, 6.14, 11.85, .3, "Business question: who fits this role, who is available, and what happened to each candidate?", 16, WHITE, True)
slides.append(s)

s = Slide("Module 03 connects the existing foundation", "The problem", "0:45", 3)
s.base()
s.text(.62, 1.72, 11.6, .5, "Two existing modules already held the facts needed for staffing.", 18, GRAY)
for x, num, head, body, color in [
    (.65, "01", "SKILL MATRIX", "Employees, catalog skills, and validation status", INDIGO),
    (4.85, "03", "DEMAND MANAGEMENT", "Requests, positions, suggestions, HR review, candidate history", MAGENTA),
    (9.05, "02", "WORKFORCE", "Projects, allocations, and point-in-time availability", CYAN),
]:
    s.rect(x, 2.6, 3.65, 2.5, WHITE, BORDER)
    s.rect(x, 2.6, 3.65, .07, color)
    s.text(x+.22, 2.9, .8, .5, num, 25, color, True)
    s.text(x+.22, 3.5, 3.2, .38, head, 13, BLACK, True)
    s.text(x+.22, 4.0, 3.15, .72, body, 13, GRAY)
s.text(4.38, 3.55, .45, .4, "→", 24, MAGENTA, True, align="c")
s.text(8.55, 3.55, .45, .4, "←", 24, MAGENTA, True, align="c")
s.text(.65, 5.72, 11.75, .75, "The demand may exist before a project. Module 03 references the existing records; it does not duplicate them.", 19, BLACK, True)
slides.append(s)

s = Slide("Requirements: make demand work visible", "The requirements", "1:30", 4)
s.base()
rows = [
    ("CAPTURE", "PMO enters a demand from PM / Delivery, even without a project."),
    ("STRUCTURE", "One demand has one or more positions, each with role, dates, allocation, seniority, notes, and skills."),
    ("FIND", "Show active workers with validated skill coverage and availability for the planned start."),
    ("REVIEW", "PMO proposes several workers; HR can add an attributed note to each selected worker."),
    ("TRACK", "Keep dated candidate events, PM outcome, position outcome, and archive history."),
]
for i, (label, body) in enumerate(rows):
    y = 1.88 + i*.86
    s.rect(.6, y, 2.1, .68, [INDIGO, MAGENTA, LAVENDER, CYAN, GRAY][i])
    s.text(.78, y+.15, 1.7, .33, label, 12, WHITE, True)
    s.rect(2.7, y, 10.05, .68, WHITE, BORDER)
    s.text(2.93, y+.13, 9.57, .43, body, 13.2, BLACK)
s.text(.65, 6.46, 11.5, .35, "PMO owns demand and candidate tracking; HR reviews selected workers; the requesting PM makes the final choice.", 13, INDIGO, True)
slides.append(s)

s = Slide("Requirements: preserve the decision trail", "The requirements", "1:30", 5)
s.base()
items = [
    ("Demand", "Client and area required; project optional; source and requesting contact retained."),
    ("Position", "Separate seat and outcome; a multi-person request can be partly filled."),
    ("Suggestion", "Several internal workers may be proposed for one open position."),
    ("Skill evidence", "Validated coverage shown as count and percentage; self-assessed skills shown separately."),
    ("HR assessment", "Append-only, authored notes on each active worker suggestion."),
    ("Candidate history", "Profile sent, feedback, interview, offer, start, and requesting PM result."),
]
for i, (head, body) in enumerate(items):
    col, row = i%3, i//3
    x, y = .6 + col*4.17, 1.9 + row*2.17
    s.rect(x, y, 3.88, 1.89, WHITE, BORDER)
    s.rect(x, y, 3.88, .065, [INDIGO, MAGENTA, CYAN][col])
    s.text(x+.2, y+.22, 3.45, .45, head, 18, BLACK, True)
    s.text(x+.2, y+.77, 3.46, .95, body, 12.8, GRAY)
s.rect(.6, 6.45, 12.22, .28, LIGHT)
s.text(.75, 6.46, 11.8, .22, "Every significant state change keeps its actor and time; rejected candidates remain tied to that position.", 11.2, INDIGO, True)
slides.append(s)

s = Slide("Decisions: keep control with the PMO", "The decisions", "1:00", 6)
s.base()
s.card(.58, 2.0, 3.83, 3.6, "BOUNDARY", "Demand before project", "PMO can capture a request immediately and connect it to a project later.", INDIGO)
s.card(4.75, 2.0, 3.83, 3.6, "LIFECYCLE", "Explicit position status", "PMO marks filled or cancelled; a demand completes when all positions are terminal.", MAGENTA)
s.card(8.93, 2.0, 3.83, 3.6, "HANDOFF", "Separate allocation", "PM acceptance or a filled position never creates a workforce allocation automatically.", CYAN)
s.text(.63, 6.15, 11.9, .43, "Why: a selected person may join a new project, expand an existing assignment, or replace someone.", 16, INDIGO, True)
slides.append(s)

s = Slide("Matching shows evidence, not a verdict", "The decisions", "1:00", 7)
s.base()
s.text(.62, 1.69, 11.7, .45, "Current view: validated requested skills / requested skills, plus separate availability and role terms.", 17, GRAY)
for i, (name, val, desc, color) in enumerate([
    ("Noah", "100%", "Java • Spring Boot • PostgreSQL", CYAN),
    ("Emma", "67%", "Two of three requested skills", MAGENTA),
    ("Alexander", "67%", "Different two of the same three", LAVENDER),
    ("Olivia", "33%", "One of three requested skills", INDIGO),
]):
    y = 2.37 + i*.83
    s.rect(.62, y, 12.05, .67, WHITE, BORDER)
    s.rect(.62, y, .08, .67, color)
    s.text(.86, y+.15, 2.25, .37, name, 16, BLACK, True)
    s.text(3.2, y+.11, 1.4, .43, val, 21, color, True)
    s.text(5.0, y+.16, 7.2, .35, desc, 14, GRAY)
s.rect(.62, 6.0, 12.05, .6, INDIGO)
s.text(.82, 6.14, 11.55, .32, "Equal percentages can hide different skill sets. No weighted score or automatic recommendation is agreed.", 14, WHITE, True)
slides.append(s)

s = Slide("Walkthrough: one demand, full traceability", "The walkthrough", "1:15", 8)
s.base()
flow = [
    ("1", "Create demand", "Client, area, source; project optional"),
    ("2", "Add positions", "Role, dates, allocation, skills"),
    ("3", "Find workers", "Skill coverage and availability"),
    ("4", "Select several", "PMO suggestion and reason"),
    ("5", "Review & track", "HR note, CV, interview, offer"),
    ("6", "Record result", "PM decision and position outcome"),
]
for i, (n, head, body) in enumerate(flow):
    col, row = i%3, i//3
    x, y = .58+col*4.18, 1.94+row*2.12
    s.rect(x, y, 3.88, 1.78, WHITE, BORDER)
    s.rect(x, y, .56, .56, [INDIGO, MAGENTA, CYAN][col])
    s.text(x+.14, y+.1, .28, .3, n, 14, WHITE, True, align="c")
    s.text(x+.2, y+.73, 3.46, .42, head, 17, BLACK, True)
    s.text(x+.2, y+1.2, 3.46, .43, body, 11.9, GRAY)
s.text(.65, 6.52, 11.7, .24, "Demo path: PMO demand detail → employee suggestions → HR review → candidate timeline → PMO position history.", 11.2, INDIGO, True)
slides.append(s)

s = Slide("Walkthrough: what the local PoC proves", "The walkthrough", "0:45", 9)
s.base()
s.rect(.6, 1.96, 7.52, 4.48, WHITE, BORDER)
s.text(.87, 2.23, 6.9, .45, "Working local flow", 22, BLACK, True)
proof = [
    "Demand and position create / edit / detail",
    "Archive and restore with retained history",
    "Several PMO worker suggestions per position",
    "HR note on each selected worker",
    "Candidate timeline and final PM result",
    "Explicit filled / cancelled / reopened position",
]
for i, p in enumerate(proof):
    y = 2.9+i*.48
    s.rect(.9, y+.08, .13, .13, MAGENTA)
    s.text(1.18, y, 6.55, .35, p, 14, BLACK)
s.rect(8.42, 1.96, 4.22, 4.48, INDIGO)
s.text(8.72, 2.29, 3.62, .42, "DEMO EVIDENCE", 13, CYAN, True)
s.text(8.72, 3.02, 3.53, 1.0, "Java skill coverage\n100% / 67% / 33%", 19, WHITE, True)
s.text(8.72, 4.42, 3.5, 1.24, "A PM rejection stays in Alexander's position history; Ava's PM acceptance remains separate from filling her position.", 14, WHITE)
slides.append(s)

s = Slide("Ready now. Next to build and decide.", "The next steps", "1:00", 10)
s.base()
s.card(.58, 1.95, 3.85, 3.86, "READY NOW", "Internal staffing flow", "PMO demand and position management; skill / availability evidence; HR reviews; internal candidate and outcome history.", CYAN)
s.card(4.75, 1.95, 3.85, 3.86, "NEXT BUILD", "Complete operations", "External candidates; shareable open-demand and in-process reports; explicit handoff into Module 02 allocation.", MAGENTA)
s.card(8.92, 1.95, 3.85, 3.86, "DECIDE WITH BUSINESS", "Set the rules", "Full-period availability; skill weighting; final fill trigger; partial positions; external-candidate data and permissions.", INDIGO)
s.rect(.6, 6.19, 12.16, .47, INDIGO)
s.text(.79, 6.28, 11.8, .25, "The next milestone is a complete, reportable candidate flow with a confirmed allocation handoff.", 14, WHITE, True)
slides.append(s)


def rels(items):
    body = ''.join(f'<Relationship Id="rId{i}" Type="{t}" Target="{target}"/>'
                   for i, (t, target) in enumerate(items, 1))
    return ('<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
            + body + '</Relationships>')


P = "http://schemas.openxmlformats.org/presentationml/2006/main"
A = "http://schemas.openxmlformats.org/drawingml/2006/main"
R = "http://schemas.openxmlformats.org/officeDocument/2006/relationships"
PKG = "http://schemas.openxmlformats.org/package/2006/relationships"

group = ('<p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/>'
         '</p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/>'
         '<a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr></p:spTree>')

master = (f'<p:sldMaster xmlns:p="{P}" xmlns:a="{A}" xmlns:r="{R}"><p:cSld>{group}</p:cSld>'
          '<p:clrMap accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" '
          'accent5="accent5" accent6="accent6" bg1="lt1" bg2="lt2" folHlink="folHlink" '
          'hlink="hlink" tx1="dk1" tx2="dk2"/>'
          '<p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst></p:sldMaster>')
layout = (f'<p:sldLayout xmlns:p="{P}" xmlns:a="{A}" xmlns:r="{R}" type="blank" preserve="1">'
          f'<p:cSld name="Blank">{group}</p:cSld><p:clrMapOvr><a:masterClrMapping/>'
          '</p:clrMapOvr></p:sldLayout>')
theme = (f'<a:theme xmlns:a="{A}" name="Skill Matrix"><a:themeElements>'
         '<a:clrScheme name="Skill Matrix"><a:dk1><a:srgbClr val="111111"/></a:dk1>'
         '<a:lt1><a:srgbClr val="FFFFFF"/></a:lt1>'
         '<a:dk2><a:srgbClr val="333453"/></a:dk2>'
         '<a:lt2><a:srgbClr val="F4F4F7"/></a:lt2>'
         '<a:accent1><a:srgbClr val="CC0B79"/></a:accent1>'
         '<a:accent2><a:srgbClr val="23C9D3"/></a:accent2>'
         '<a:accent3><a:srgbClr val="8587CC"/></a:accent3>'
         '<a:accent4><a:srgbClr val="333453"/></a:accent4>'
         '<a:accent5><a:srgbClr val="62636C"/></a:accent5>'
         '<a:accent6><a:srgbClr val="D9D9E2"/></a:accent6>'
         '<a:hlink><a:srgbClr val="CC0B79"/></a:hlink>'
         '<a:folHlink><a:srgbClr val="8587CC"/></a:folHlink></a:clrScheme>'
         '<a:fontScheme name="Skill Matrix"><a:majorFont><a:latin typeface="Arial"/></a:majorFont>'
         '<a:minorFont><a:latin typeface="Arial"/></a:minorFont></a:fontScheme>'
         '<a:fmtScheme name="Skill Matrix"><a:fillStyleLst><a:solidFill><a:srgbClr val="FFFFFF"/>'
         '</a:solidFill></a:fillStyleLst><a:lnStyleLst><a:ln w="9525"><a:solidFill>'
         '<a:srgbClr val="D9D9E2"/></a:solidFill></a:ln></a:lnStyleLst>'
         '<a:effectStyleLst><a:effectStyle><a:effectLst/></a:effectStyle></a:effectStyleLst>'
         '<a:bgFillStyleLst><a:solidFill><a:srgbClr val="FFFFFF"/></a:solidFill>'
         '</a:bgFillStyleLst></a:fmtScheme></a:themeElements></a:theme>')

presentation = (f'<p:presentation xmlns:p="{P}" xmlns:a="{A}" xmlns:r="{R}">'
                '<p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst>'
                '<p:sldIdLst>' + ''.join(f'<p:sldId id="{256+i}" r:id="rId{2+i}"/>'
                                          for i in range(len(slides))) + '</p:sldIdLst>'
                f'<p:sldSz cx="{u(W)}" cy="{u(H)}" type="screen16x9"/>'
                '<p:notesSz cx="6858000" cy="9144000"/></p:presentation>')

ct = ('<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
      '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
      '<Default Extension="xml" ContentType="application/xml"/>'
      '<Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/>'
      '<Override PartName="/ppt/slideMasters/slideMaster1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideMaster+xml"/>'
      '<Override PartName="/ppt/slideLayouts/slideLayout1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideLayout+xml"/>'
      '<Override PartName="/ppt/theme/theme1.xml" ContentType="application/vnd.openxmlformats-officedocument.theme+xml"/>'
      + ''.join(f'<Override PartName="/ppt/slides/slide{i}.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>'
                for i in range(1, len(slides)+1)) + '</Types>')

with ZipFile(OUT, "w", ZIP_DEFLATED) as z:
    def put(name, value):
        z.writestr(name, '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' + value)

    put('[Content_Types].xml', ct)
    put('_rels/.rels', rels([(R+'/officeDocument', 'ppt/presentation.xml')]))
    put('ppt/presentation.xml', presentation)
    put('ppt/_rels/presentation.xml.rels', rels(
        [(R+'/slideMaster', 'slideMasters/slideMaster1.xml')]
        + [(R+'/slide', f'slides/slide{i}.xml') for i in range(1, len(slides)+1)]))
    put('ppt/slideMasters/slideMaster1.xml', master)
    put('ppt/slideMasters/_rels/slideMaster1.xml.rels', rels([
        (R+'/slideLayout', '../slideLayouts/slideLayout1.xml'),
        (R+'/theme', '../theme/theme1.xml')]))
    put('ppt/slideLayouts/slideLayout1.xml', layout)
    put('ppt/slideLayouts/_rels/slideLayout1.xml.rels', rels([
        (R+'/slideMaster', '../slideMasters/slideMaster1.xml')]))
    put('ppt/theme/theme1.xml', theme)
    for i, slide in enumerate(slides, 1):
        put(f'ppt/slides/slide{i}.xml', slide.finish())
        put(f'ppt/slides/_rels/slide{i}.xml.rels', rels([
            (R+'/slideLayout', '../slideLayouts/slideLayout1.xml')]))

print(f'Created {OUT} ({len(slides)} slides, {OUT.stat().st_size:,} bytes)')

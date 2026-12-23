"""Build the downloadable papers from the same fixtures as the web pages.

Run after npm ci with Python 3.11+ and the packages in requirements-pdf.txt.
The generated files are committed site assets. The web server does not need Python.
"""
import json
from io import BytesIO
from pathlib import Path
from decimal import Decimal
from fontTools.ttLib import TTFont as SourceFont
from fontTools.varLib.instancer import instantiateVariableFont
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.lib.utils import simpleSplit
from pypdf import PdfReader

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'output/pdf'
DATA = ROOT / 'src/data/research'
OUT.mkdir(exist_ok=True, parents=True)
W, H = A4
L, R = 47, W - 47
WIDTH = R - L
INK, BODY, BLUE = '#101623', '#3e4c65', '#204ff5'
ICE, KEY, FAINT, WHITE = '#f2f6fd', '#d2deef', '#96b5fc', '#ffffff'

def loadfont(name, weight, family='plus-jakarta-sans'):
    file = ROOT / 'node_modules/@fontsource-variable' / family / 'files' / (family+'-latin-wght-normal.woff2')
    f = instantiateVariableFont(SourceFont(file), {'wght': weight}, inplace=True)
    # Register distinct static names so ReportLab keeps both text weights.
    for record in f['name'].names:
        if record.nameID == 6:
            record.string = (family.title().replace('-', '')+'-'+str(weight)).encode(record.getEncoding())
    f.flavor = None
    data = BytesIO()
    f.save(data)
    data.seek(0)
    pdfmetrics.registerFont(TTFont(name, data))

loadfont('Jakarta', 450)
loadfont('Display', 750)
loadfont('Geist', 480, 'geist-mono')

def text(x, y, value, size=10.4, font='Jakarta', color=INK, align='left'):
    value = str(value).replace('–','-').replace('—','-')
    c.setFont(font, size)
    c.setFillColor(HexColor(color))
    func = c.drawRightString if align == 'right' else c.drawCentredString if align == 'center' else c.drawString
    func(x, H-y, value)

def line(y, color=KEY, x=L, end=R):
    c.setLineWidth(.6)
    c.setStrokeColor(HexColor(color))
    c.line(x, H-y, end, H-y)

def box(x, y, w, h, color=ICE, r=8):
    c.setFillColor(HexColor(color))
    c.roundRect(x, H-y-h, w, h, r, stroke=0, fill=1)

def paragraph(y, s, size=10.4, leading=16.3, font='Jakarta', color=BODY, x=L, width=WIDTH):
    for row in simpleSplit(s, font, size, width):
        text(x, y, row, size, font, color)
        y += leading
    return y

def start(path, title):
    global c
    c = canvas.Canvas(str(path), pagesize=A4, pageCompression=1, invariant=True, lang='en-US')
    c.setTitle(title)
    c.setAuthor('PayToCrawl.com')
    c.setSubject('Worked example with illustrative data')

def chrome(number, count, label):
    # The brand geometry matches the two paths in public/favicon.svg.
    c.saveState()
    c.translate(L, H-28)
    c.scale(.64, -.64)
    c.setFillColor(HexColor(BLUE))
    p = c.beginPath()
    p.moveTo(2, 3)
    p.lineTo(23, 3)
    p.curveTo(37, 3, 37, 24, 23, 24)
    p.lineTo(13, 24)
    p.lineTo(17, 17)
    p.lineTo(23, 17)
    p.curveTo(28, 17, 28, 10, 23, 10)
    p.lineTo(2, 10)
    p.close()
    p.moveTo(2, 13)
    p.lineTo(15, 13)
    p.lineTo(6, 29)
    p.lineTo(2, 29)
    p.close()
    c.drawPath(p, fill=1, stroke=0)
    c.restoreState()
    text(L+25, 45, 'PayToCrawl', 14, 'Display')
    text(R, 44, label.upper(), 8.6, 'Geist', BODY, 'right')
    line(61)
    line(788)
    text(L, 810, 'PAYTOCRAWL.COM     /     ILLUSTRATIVE DATA', 8, 'Geist', BODY)
    text(R, 810, str(number).zfill(2)+'   /   '+str(count).zfill(2), 8, 'Geist', BODY, 'right')

def finish(y):
    assert y <= 782, ('Overflow', y, c.getPageNumber())
    c.showPage()

def verify(path, n):
    c.save()
    doc=PdfReader(path)
    assert len(doc.pages)==n
    for page in doc.pages:
        content=page.extract_text()
        assert 'ILLUSTRATIVE DATA' in content and len(content)>450
    print(path.name, n, 'pages')

def heading(y, number, title):
    text(L, y-1, str(number).zfill(2), 11, 'Geist', BLUE)
    text(L+30, y, title, 16, 'Display')
    return y+26

def callout(y, title, body):
    count=len(simpleSplit(body,'Jakarta',10.2,WIDTH-38))
    box(L,y,WIDTH,49+count*15.3)
    text(L+18,y+21,title.upper(),8.8,'Geist',BLUE)
    return paragraph(y+41,body,10.2,15.3,x=L+18,width=WIDTH-38)+7

def makeissue(item):
    path=OUT/('state-of-the-bots-'+item['slug']+'.pdf')
    start(path, 'State of the Bots - '+item['period']+' - '+item['name'])
    chrome(1,2,'State of the Bots   /   '+item['period'])
    text(L,92,'RESEARCH SERIES    /    SAMPLE MONTH',9,'Geist',BLUE)
    end=paragraph(136,item['title'],27.3,33,'Display',INK)
    end=paragraph(end+5,item['abstract'],11.6,18)
    y=end+14
    box(L,y,WIDTH,185)
    text(L+18,y+25,'Successful AI reads',13,'Display')
    text(R-17,y+25,'5-DAY INTERVALS',8.4,'Geist',BODY,'right')
    values=item['buckets']
    for i, value in enumerate(values):
        x=L+22+i*(WIDTH-42)/6
        w=(WIDTH-42)/6-10
        h=83*value/max(values)
        box(x,y+143-h,w,h,BLUE if value==max(values) else FAINT,3)
        text(x+w/2,y+136-h,str(value//1000)+'K',9.5,'Geist',INK,'center')
        text(x+w/2,y+162,str(5*i+1)+'-'+str(5*i+5),8.8,'Geist',BODY,'center')
    y+=223
    reads=sum(values)
    visits=item['referrals']
    paid=item['paid']
    amount=Decimal(paid)*Decimal(item['rate'])/100000
    items=[('AI reads',f'{reads:,}'),('Attributed visits',f'{visits:,}'),('Reads per referral',f'{reads/visits:,.0f}'),
           ('Licensed reads',f'{paid:,}'),('Share of reads licensed',f'{paid/reads:.0%}'),
           ('Rate per 1,000 reads',f"${item['rate']/100:,.2f}"),('Illustrative gross revenue',f'${amount:,.2f}')]
    text(L,y,'A 30-day view',16,'Display')
    y+=13
    for i,(field,value) in enumerate(items):
        line(y)
        text(L,y+17.5,field,10.2,'Display' if i==6 else 'Jakarta',INK)
        text(R,y+17.5,value,10.1,'Geist',BLUE if i==6 else INK,'right')
        y+=27
    end=paragraph(y+16,'This fictional month illustrates a calculation. Rates and volumes are examples. The amount excludes fees, taxes and other adjustments.',9.3,14)
    finish(end)
    chrome(2,2,'State of the Bots   /   '+item['period'])
    y=paragraph(107,item['question'],21.5,27,'Display',INK)
    for i,(name,first,second) in enumerate(item['topics']):
        y=heading(y+19,i+1,name)
        y=paragraph(y,first,10.2,15.7)
        y=paragraph(y+5,second,10.2,15.7)+5
    y=callout(y+9,'Try this with your own data',item['action'])
    y=paragraph(y+21,'Method. Each point covers five days. Divide successful reads by attributed visits for the ratio. Multiply licensed reads by the rate per thousand and divide by 1,000 for gross revenue. The issues use different scenarios and cannot establish a market trend.',9,13.7)
    finish(y)
    verify(path,2)

def paperpart(y, paper, index, size=10.4, leading=16):
    name,first,second=paper['sections'][index-1]
    y=heading(y,index,name)
    y=paragraph(y,first,size,leading)
    return paragraph(y+6,second,size,leading)

def makepaper(paper):
    path=OUT/'agent-sites.pdf'
    start(path,paper['title'])
    label='Methods paper   /   Agent Sites'
    chrome(1,4,label)
    text(L,102,'METHODS     /     AGENT COMMERCE',9,'Geist',BLUE)
    y=paragraph(149,paper['title'],29,35,'Display',INK)
    text(L,y+5,paper['subtitle'],13,'Jakarta',BODY)
    y+=62
    text(L,y,'Abstract',16,'Display')
    y=paragraph(y+26,paper['abstract'],11.1,17.2)
    y=paperpart(y+33,paper,1)
    y+=17
    box(L,y,WIDTH,163)
    text(L+20,y+26,'Completed tasks',13,'Display')
    text(R-20,y+25,'100 RUNS PER SURFACE',8.6,'Geist',BODY,'right')
    for index,(name,value) in enumerate([('Storefront',82),('Agent Site',93)]):
        pos=y+56+51*index
        text(L+20,pos,name,10.5,'Display')
        text(R-20,pos,str(value)+'%',11,'Geist',BLUE,'right')
        box(L+20,pos+9,WIDTH-40,13,'#dbe5f5',3)
        box(L+20,pos+9,(WIDTH-40)*value/100,13,[FAINT,BLUE][index],3)
    finish(y+163)
    for i,(title,part,note) in enumerate([
        ('Define the task',2,'Keep the source record beside the expected result. A reviewer should be able to trace every product fact in the answer back to the same catalogue entry.'),
        ('Plan the comparison',5,'Record the run ID, question, starting state, expected outcome, surface, observed result, elapsed time, failure type and first point of divergence.'),
    ]):
        chrome(i+2,4,label)
        text(L,111,title,25,'Display')
        y=154
        for j in range(3):
            y=paperpart(y,paper,part+j)+27
        y=callout(y-6,'Reviewer checklist' if not i else 'Run record',note)
        finish(y)
    chrome(4,4,label)
    y=paperpart(106,paper,8,10.1,15.5)+10
    box(L,y,WIDTH,26,ICE,3)
    coords=[L+9,L+227,L+308,L+400,R-9]
    for i,field in enumerate(['Task','Store','Agent','Store time','Agent time']):
        text(coords[i],y+17,field,9,'Display',INK,'right' if i else 'left')
    y+=26
    for name,a,b,u,v in paper['tasks']:
        for i,value in enumerate([name,str(a)+'/20',str(b)+'/20',str(u)+' s',str(v)+' s']):
            text(coords[i],y+16,value,9.3,'Geist' if i else 'Jakarta',BLUE if i in (2,4) else INK,'right' if i else 'left')
        line(y+23)
        y+=23
    y=paragraph(y+17,'Completion counts out of 20 attempts per task. Times are mean seconds for successful runs.',9,13.4)
    for j in (9,10):
        y=paperpart(y+24,paper,j,10.1,15.5)
    finish(y)
    verify(path,4)

for item in json.loads((DATA/'issues.json').read_text()):
    makeissue(item)
makepaper(json.loads((DATA/'paper.json').read_text()))

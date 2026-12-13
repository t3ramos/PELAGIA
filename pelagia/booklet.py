"""Illustrated German field guide. Build supporting art with node media/book-assets.cjs."""
import json
import math
import os
from pathlib import Path
from reportlab.pdfgen.canvas import Canvas
from reportlab.pdfbase import pdfmetrics as fm
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import HexColor
from reportlab.lib.utils import simpleSplit, ImageReader

root = Path(os.environ.get("PELAGIA_MEDIA", ".render"))
art = root / 'book'
data = json.loads((art / 'book.json').read_text(encoding="utf-8"))
fonts = Path(os.environ.get("PELAGIA_FONTS", "/usr/share/fonts/truetype"))
for key, path in [('S', 'open-sans/OpenSans-Regular'), ('B', 'open-sans/OpenSans-Semibold'),
                  ('H', 'liberation/LiberationSerif-Regular'), ('I', 'liberation/LiberationSerif-Italic')]:
    fm.registerFont(TTFont(key, str(fonts / (path + '.ttf'))))

w, h = 620, 878
L, R = 44, w - 44
span = R - L
pdf = Canvas(str(root / 'Bewegungsoekologie.pdf'), pagesize=(w, h), pageCompression=1, invariant=True, lang="de")
pdf.setTitle('PELAGIA · Bewegungsökologie, Spielanleitung und Riffatlas')
pdf.setAuthor('PELAGIA')
pdf.setSubject('Drei Akte, neun Lebensräume und 36 Tauchgänge')
pdf.setCreator('PELAGIA · Feldbuch')
pdf.setViewerPreference('DisplayDocTitle', 'true')
navy, surface, panel = '#031324', '#0a2539', '#0a2235'
cream, ice, mist = '#fff6e8', '#c5deeb', '#9dbece'
peach, mint, lilac, gold = '#ffb28e', '#79ead0', '#cca4ff', '#ffd77b'
blue, rose, rule = '#60dff3', '#ff92ac', '#244455'
actColors = [peach, mint, lilac]
roman = ['I', 'II', 'III']
total = 12
current = 0


def width(s, size, face='S'):
    return fm.stringWidth(s, face, size)


def txt(s, x, y, size=11.5, face='S', color=ice, align='left', limit=None, track=0):
    s = str(s)
    length = width(s, size, face) + max(0, len(s) - 1) * track
    if limit is not None and length > limit:
        size *= (limit - max(0, len(s) - 1) * track) / width(s, size, face)
        length = limit
    if align == 'right':
        x -= length
    if align == 'center':
        x -= length / 2
    if x < -1 or x + length > w + 1 or y > h - 4:
        raise ValueError(f'Overflow on page {current}: {s}')
    stream = pdf.beginText(x, h-y)
    stream.setFont(face, size)
    stream.setFillColor(HexColor(color))
    stream.setCharSpace(track)
    stream.textOut(s)
    stream.setCharSpace(0)
    pdf.drawText(stream)
    return length


def para(s, x, y, maxwidth, size=11.5, leading=None, face='S', color=ice):
    leading = leading or size * 1.49
    for part in s.split('\n'):
        for line in simpleSplit(part, face, size, maxwidth):
            txt(line, x, y, size, face, color)
            y += leading
    return y


def upper(s, x, y, color=peach, size=9, align='left', limit=None):
    return txt(s.upper(), x, y, size, 'B', color, align, limit, 1.24)


def rect(x, top, wid, ht, color, radius=0):
    pdf.setFillColor(HexColor(color))
    pdf.roundRect(x, h-top-ht, wid, ht, radius, stroke=0, fill=1)


def line(x, y, x1, y1, color=rule, thickness=.72):
    pdf.setStrokeColor(HexColor(color))
    pdf.setLineWidth(thickness)
    pdf.line(x, h-y, x1, h-y1)


def dot(x, y, radius, color):
    pdf.setFillColor(HexColor(color))
    pdf.circle(x, h-y, radius, stroke=0, fill=1)


def image(name, x, top, wid, ht, radius=0, contain=False):
    p = Path(name)
    if not p.is_absolute() and p.parent == Path('.'):
        p = art / p
    if not p.suffix:
        p = p.with_suffix('.jpg')
    reader = ImageReader(str(p))
    iw, ih = reader.getSize()
    scale = (min if contain else max)(wid / iw, ht / ih)
    pdf.saveState()
    clip = pdf.beginPath()
    clip.roundRect(x, h-top-ht, wid, ht, radius)
    pdf.clipPath(clip, stroke=0)
    pdf.drawImage(reader, x+(wid-iw*scale)/2, h-top-ht+(ht-ih*scale)/2, iw*scale, ih*scale, mask='auto')
    pdf.restoreState()


def jump(n, x, top, wid, ht):
    pdf.linkRect('', f'page-{n}', (x, h-top-ht, x+wid, h-top), relative=0, thickness=0)


def page(n, title, section='SPIELFÜHRER', accent=peach):
    global current
    current = n
    pdf.bookmarkPage(f'page-{n}')
    pdf.addOutlineEntry(title, f'page-{n}')
    rect(0, 0, w, h, navy)
    if n > 1:
        upper('PELAGIA', L, 44, accent, 10)
        line(L+75, 40, L+116, 40, accent)
        upper(section, L+131, 44, accent)
        upper('Zum Inhalt', R, 44, mist, 8.5, 'right')
        jump(1, R-81, 24, 87, 30)
        txt(title, L-1, 101, 38, 'H', cream, limit=span)
    line(L, 820, R, 820)
    upper('Bewegungsökologie', L, 845, mist, 8.2)
    upper(f'{n:02d}   /   {total:02d}', R, 845, accent, 8.6, 'right')


def sub(title, copy, x, y, width, size=11.5):
    txt(title, x, y, 22, 'H', cream, limit=width)
    return para(copy, x, y+23, width, size)


def next_page():
    pdf.showPage()


# Cover and linked table of contents.
page(1, 'PELAGIA · Feldbuch')
image(root / 'cover.jpg', 0, 0, w, 349)
upper('Ein Ozean lernt', L, 132, peach, 9.5)
txt('PELAGIA', L-2, 195, 55, 'H', cream, track=3.7)
txt('Das Feldbuch', L, 235, 21, 'I', ice)
upper('Drei Akte    /    Neun Lebensräume    /    36 Tauchgänge', L, 393, peach)
txt('Bewegungsökologie', L-1, 452, 42, 'H', cream)
para('Eine Qualle lernt deine Bewegung und gibt sie weiter. Folge ihr vom ersten Licht am Korallenriff bis zum tiefsten Graben der Erde.', L, 482, span-5, 14)
upper('Inhalt   ·   Kapitel direkt anwählen', L, 563, mist, 8.6)
entries = [
    'Dein erster Strich', 'Sechs Arten der Weitergabe', 'Akt I · Im Sonnenlicht', 'Akt II · Im Zwielicht',
    'Akt III · In der Tiefe', 'Bestzeiten und Medaillen', 'Erfolge und Leuchtfarben', 'Das Urmeer',
    'Riffeditor und Spielstand', 'Der Genreentwurf', 'Neun Fragen ans Meer'
]
for i, title in enumerate(entries):
    column, row = divmod(i, 6)
    x, y = L+column*279, 598+row*34
    line(x, y-21, x+252, y-21)
    txt(f'{i+2:02d}', x, y, 10.5, 'B', peach)
    txt(title, x+30, y, 11.6, 'B', ice, limit=215)
    jump(i+2, x, y-19, 252, 29)
next_page()

page(2, 'Dein erster Strich')
para('Öffne PELAGIA.html im Browser und wähle „Eintauchen“. Nach dem ersten Riffporträt beginnt dein Tauchgang.', L, 140, span, 13)
image('chain', L, 193, span, 280, 12)
upper('Akt I    /    Zwei Arme', L, 497)
txt('Eine einzige Ecke erzeugt mehrere Wege.', R, 497, 10.4, 'I', mist, 'right')
sub('01   Beginne im Ring', 'Ziehe im ersten Tauchgang von der Qualle im hellen Ring zur nächsten blauen und lass los. Jede geweckte Qualle wiederholt die ganze Bewegung von ihrem eigenen Ort aus.', L, 552, 244)
sub('02   Zeichne eine Ecke', 'Im zweiten Tauchgang biegst du an der ersten blauen Qualle ab. Sie übernimmt auch den Rest deiner Geste. So können die Kopien zwei verschiedene Äste erreichen.', L+281, 552, 251)
line(L, 694, R, 694)
sub('03   Beobachte die Weitergabe', 'Halte die Wiedergabe an und tippe auf eine Qualle. Die hellen Spuren zeigen, von wem sie die Bewegung hat. In der Zeitlupe kannst du jeden Kontakt noch einmal verfolgen.', L, 730, span)
next_page()

page(3, 'Sechs Arten der Weitergabe')
para('Der erste Kontakt entscheidet, welche Geste eine Qualle übernimmt. Die gelbe Qualle wartet auf den zweiten Kontakt.', L, 137, span, 12.5)
roleColors = [blue, lilac, gold, rose, mint, '#c7dcff']
paths = [
    [(0,1),(1,1),(1,0)], [(0,0),(0,1),(1,1)], [(0,1),(1,1),(1,0)],
    [(1,1),(0,1),(0,0)], [(1,1),(1,0),(0,0)], [(1,0),(1,1),(0,1)]
]
for i, (name, description) in enumerate(data['rules']):
    top = 184 + 93*i
    line(L, top, R, top)
    image(f'role-{i+1}.png', L, top+4, 76, 82, contain=True)
    txt(name, 132, top+26, 20, 'H', roleColors[i])
    para(description, 132, top+46, 343, 10.6, 14.5)
    pts = [(508+42*u, top+29+35*v) for u, v in paths[i]]
    for a, b in zip(pts, pts[1:]):
        line(*a, *b, roleColors[i], 2.2)
    dot(*pts[0], 4.2, cream)
    x, y = pts[-1]
    angle = math.atan2(y-pts[-2][1], x-pts[-2][0])
    for turn in [-.58, .58]:
        line(x, y, x-8*math.cos(angle+turn), y-8*math.sin(angle+turn), roleColors[i], 2.2)
line(L, 742, R, 742)
para('Die Skizzen zeigen dieselbe Ecke im Querformat. Der helle Punkt markiert den Start. Im Hochformat dreht sich das Feld mit. Rosa vertauscht dann oben und unten.', L, 767, span, 10.8, 15, 'S', mist)
next_page()

# Each habitat uses the source-checked story from the playable build.
for a in range(3):
    accent = actColors[a]
    page(a+4, data['acts'][a], 'FELDATLAS    /    AKT ' + roman[a], accent)
    for j in range(3):
        i = a*3+j
        area = data['reefs'][i]
        y = 131 + j*225
        line(L, y, R, y)
        image('reef-'+str(i), L, y+18, 192, 113, 9)
        upper(f'{i+1:02d}   /   {area["place"]}', L, y+153, accent, 8.1, limit=193)
        para(area['fact'], L, y+175, 192, 11, 15, 'B', cream)
        x = L+211
        txt(area['name'], x, y+38, 22, 'H', cream, limit=R-x)
        yy = y+62
        for text in area['story']:
            yy = para(text, x, yy, R-x, 10.45, 14.45) + 3
        if yy > y+201:
            raise ValueError('Story exceeds box: '+area['name'])
        count = len(area['sources'])
        left = x
        for label, url in area['sources']:
            width1 = txt(label, left, y+205, 8.6, 'B', accent, limit=(R-x-10*(count-1))/count)
            pdf.linkURL(url, (left, h-y-209, left+width1, h-y-193), relative=0, thickness=0)
            left += width1+10
    next_page()

page(7, 'Bestzeiten und Medaillen')
para('Die Uhr startet mit dem ersten Strich. Die Zeit zwischen Fehlversuchen zählt mit. Automatisches Schwimmen, Zeitlupe und Menüs pausieren die Uhr.', L, 136, span, 12)
for a in range(3):
    top = 187+174*a
    accent = actColors[a]
    upper(f'Akt {roman[a]}   /   {data["acts"][a]}', L, top+2, accent, 9.4)
    for col in range(2):
        x = L+col*273
        line(x, top+12, x+258, top+12)
        for k, label in enumerate(['Tauchgang', 'Gold bis', 'Silber bis']):
            txt(label, x+[0,198,256][k], top+28, 9.3, 'B', [mist,gold,ice][k], 'left' if k==0 else 'right')
        for row in range(6):
            i = a*12 + col*6 + row
            v = data['levels'][i]
            y = top+47+row*19.5
            if row%2==0:
                rect(x-3, y-13, 265, 18, panel, 4)
            txt(f'{i%12+1:02d}', x+2, y, 9.4, 'B', accent)
            txt(v['name'], x+25, y, 10.45, 'S', cream, limit=126)
            for k, t in enumerate(['gold','silver']):
                txt(f'{v[t]/100:.2f} s'.replace('.',','), x+[198,256][k], y, 10, 'B', [gold,ice][k], 'right')
line(L, 703, R, 703)
txt('Bronze für jede weitere Lösung', L, 734, 21, 'H', peach)
para('Eine Zeit genau auf der Grenze verdient die höhere Medaille. Die fünf besten Zeiten jedes Tauchgangs lassen sich erneut abspielen. „Spur“ kennzeichnet einen Lauf mit Lösungshilfe. Der kürzeste Strich bleibt separat gespeichert.', L, 757, span, 11, 15.4)
next_page()

page(8, 'Erfolge und Leuchtfarben')
para('Das Pokalsymbol öffnet die Sammlung. Wähle eine freigeschaltete Form und eine der acht Leuchtfarben für deine Startqualle.', L, 134, span, 12)
rect(L, 179, span, 149, surface, 14)
for i, name in enumerate(data['forms']):
    cell = span/6
    x = L+i*cell
    image(f'form-{i}.png', x+3, 184, cell-6, 115, contain=True)
    txt(name, x+cell/2, 311, 9.6, 'B', cream, 'center', cell-6)
upper('Erfolg', L, 362, mist)
upper('Aufgabe', 175, 362, mist)
upper('Belohnung', R, 362, mist, align='right')
for j, (name, objective, reward, category) in enumerate(data['rewards']):
    y = 392+j*30.6
    line(L, y-18, R, y-18)
    txt(name, L, y, 10.5, 'B', cream, limit=125)
    txt(objective, 175, y, 10.2, 'S', ice, limit=302)
    txt(reward, R, y, 10.3, 'B', mint if category=='form' else peach, 'right', 89)
line(L, 745, R, 745)
txt('Form', L, 775, 10.5, 'B', mint)
txt('Leuchtfarbe', L+47, 775, 10.5, 'B', peach)
para('Deine Wahl verändert Aussehen und Leuchten. Die Kontaktabstände bleiben für alle Formen gleich.', 184, 775, 391, 10.6, 15)
next_page()

page(9, 'Das Urmeer', 'Experiment    /    90 Sekunden', mint)
para('Deine Qualle schwimmt eine Schleife aus 40 Richtungen. Zwei Farben können eine neue Linie gründen. Erreicht sie in 90 Sekunden Generation zehn?', L, 134, span, 12.25)
image('lab', L, 178, 240, 203, 12)
txt('Ein Versuch mit zwei Gesten', 304, 203, 20, 'H', cream, limit=269)
para('Zeichne eine enge Schleife um mehrere grüne Lichtpunkte. Lass eine Gerade die Schleife kreuzen. Bei einer Begegnung können zwei Farben ihre Gesten mischen.', 304, 228, 270, 11)
para('Nach zwei Nahrungspunkten entsteht ein Kind. Es übernimmt den Anfang der einen und das Ende der anderen Geste. Leichte Veränderungen machen jeden Weg eigenständig.', 304, 311, 270, 11)
line(L, 407, R, 407)
txt('Die Bewegung im Stammbaum', L, 444, 24, 'H', cream)
split = data['split']
para('Pausiere und tippe eine Qualle an. Im Beispiel vererbt das erste Tier '+str(split)+' Richtungen, das zweite die übrigen '+str(data['genes']-split)+'. Der weiße Punkt im Kind zeigt den Wechsel.', L, 471, span, 11.6)
rect(L, 513, span, 174, panel, 10)
for j, label in enumerate(['Anfang', 'Ende', 'Kind']):
    txt(label, L+(j+.5)*span/3, 538, 10.6, 'B', ice, 'center')
image('cross.png', L+10, 545, span-20, 131, contain=True)
para('Alle sieben Sekunden wächst ein Strich nach. Nach jeweils 30 Sekunden verlagert sich das Futter. „Saat“ bewahrt deine kürzesten Lösungen und die zuletzt im Stammbaum gespeicherte Geste auf.', L, 723, span, 11.6, 16.4)
para('Die Vererbung gezeichneter Wege ist eine Spielregel. Sie vereinfacht biologische Vorgänge stark.', L, 790, span, 10.2, 14, 'I', mist)
next_page()

page(10, 'Riffeditor und Spielstand', 'Werkstatt')
image('editor', L, 137, 251, 148, 10)
txt('Dein eigenes Riff', 317, 158, 21, 'H', cream)
para('Tippe ins Wasser oder ziehe Tiere an einen neuen Ort. Teste mit „Spielen“, ob du alle wecken kannst. Jedes Riff hat eigene Medaillen und Bestzeiten. Unter „Riff laden“ findest du die letzten zwölf gelösten Entwürfe wieder.', 317, 183, 259, 11.1, 16)
upper('Bonus-Riff    /    Die Treppe', L, 324)
para('Kopiere den kompletten Code und wähle „Tauchgänge“, dann „Riff laden“. Schaffst du die Treppe mit einer geraden Bewegung?', L, 350, span)
code = data['code']
rect(L, 391, span, 78, surface, 10)
for j in range(0,len(code),79):
    txt(code[j:j+79], L+14, 414+(j//79)*18, 10.2, 'Courier', mint)
sub('Auf einem neuen Gerät weiterspielen', 'Öffne in den Einstellungen „Spielstand“ und dann „Datei sichern“. Öffne im neuen Browser die aktuelle HTML-Datei und wähle „Spielstand“ und „Datei öffnen“. Beim Zusammenführen bleiben jeweils die besten Zeiten und kürzesten Wege erhalten.', L, 513, span, 11.4)
para('Eine lokal geöffnete Datei kann nach dem Verschieben einen eigenen Speicherbereich erhalten. Sichere deinen Stand vor einem Wechsel. Das Spiel funktioniert auch ohne Internet.', L, 620, span, 10.8, 15.4, 'S', mist)
line(L, 676, R, 676)
txt('Ohne Ziehen spielen', L, 709, 21, 'H', cream)
para('Aktiviere „Punkt für Punkt“ und tippe die Ecken deiner Geste an. Mit der Tastatur wählst du das Feld über Tab aus. Pfeile bewegen das Fadenkreuz, die Leertaste setzt eine Ecke, die Rücktaste löscht sie. Eingabe startet die Bewegung.', L, 735, span, 11.5, 16.4)
next_page()

page(11, 'Der Genreentwurf', 'Spielidee    /    Bewegungsökologie', lilac)
txt('Was geschieht, wenn jemand anderes', L, 165, 29, 'I', cream)
txt('deine Bewegung übernimmt?', L, 201, 29, 'I', cream)
para('„Bewegungsökologie“ ist ein Vorschlag für eine Familie von Spielen. Das Zusammenspiel aus Zeichnen, Weitergeben und Verändern bildet ihren Kern. Verwandte Ideen finden sich bereits in Zeichenrätseln, Schwarmspielen und Evolutionssimulationen.', L, 246, span, 12.3, 18)
steps = [('Erfinden','Du gestaltest selbst eine Bewegung.'),('Vererben','Andere übernehmen sie von ihrem eigenen Ort aus.'),('Verändern','Jede Begegnung kann die nächste beeinflussen.')]
for i, (word, desc) in enumerate(steps):
    x = L+182*i
    if i<2:
        line(x, 355, x+182, 355, '#6c638e', 1.3)
    dot(x+6, 355, 6, lilac)
    txt(word, x, 394, 20, 'H', cream)
    para(desc, x, 417, 158, 10.7, 15.5)
line(L, 485, R, 485)
upper('Zwei weitere Spielideen   /   Konzepte', L, 514, lilac)
sub('Die Stadt tanzt', 'Auf einem Platz beginnt jemand mit deiner Schrittfolge. Vorübergehende übernehmen den Rhythmus und verändern einzelne Schritte. Auf Treppen werden Schritte zu Sprüngen. In engen Gassen rücken die Tanzenden zusammen.', L, 556, 248, 11.5)
sub('Die letzte Fähre', 'Zwei Menschen zeichnen Flugmanöver in einem Archipel schwebender Inseln. An jeder Station erlernen wartende Gleiter die Bewegung. Starker Wind verbiegt die Kurve und die nächste Flotte übernimmt diese Abweichung.', 325, 556, 251, 11.5)
para('Kann eine kleine Pause in deiner Folge zwei getrennte Viertel zum selben Takt tanzen lassen?', L, 724, 248, 12.4, 17.4, 'I', lilac)
para('Welchen Umweg muss dein Gleiter nehmen, damit die andere Flotte später die Fähre erreicht?', 325, 724, 251, 12.4, 17.4, 'I', lilac)
next_page()

page(12, 'Neun Fragen ans Meer', 'Feldnotizen    /    Selbsttest', mint)
para('Teste dein Wissen ohne Blick auf die Texte. Ein Klick auf einen Ort führt zurück zur passenden Seite im Feldatlas. Im Spiel zählen die richtigen Antworten für deine Sammlung.', L, 135, span, 12, 17)
for i, habitat in enumerate(data['reefs']):
    a=i//3
    y=198+i*62
    line(L,y,R,y)
    txt(f'{i+1:02d}',L+1,y+27,15,'H',actColors[a])
    txt(habitat['question'],L+28,y+25,11.8,'B',cream,limit=392)
    txt(habitat['name']+'   ›',R,y+25,9.5,'B',actColors[a],'right',107)
    jump(a+4,R-112,y+5,118,35)
    opts='      '.join(chr(65+j)+'   '+opt for j,opt in enumerate(habitat['answers']))
    txt(opts,L+28,y+46,10.3,'S',ice,limit=500)
line(L,757,R,757)
answers='     '.join(str(i+1)+' '+chr(65+habitat['correct']) for i,habitat in enumerate(data['reefs']))
upper('Lösungen',L,786,mint,8.5)
txt(answers,R,786,10.7,'B',ice,'right',421)
next_page()
pdf.save()
print(f'{current} Seiten mit {len(data["reefs"])} Riffporträts und {len(data["levels"])} Medaillenzielen erstellt.')

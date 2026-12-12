from reportlab.pdfgen.canvas import Canvas
from reportlab.pdfbase import pdfmetrics as fm
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import HexColor
from reportlab.lib.utils import simpleSplit
from pathlib import Path
for k,p in [('S','open-sans/OpenSans-Regular'),('B','open-sans/OpenSans-Semibold'),('T','liberation/LiberationSerif-Regular')]:
 fm.registerFont(TTFont(k,'/usr/share/fonts/truetype/'+p+'.ttf'))
w,h=600,850
c=Canvas('../Bewegungsoekologie.pdf',pagesize=(w,h))
c.setTitle('Bewegungsökologie – Das Spielprinzip von PELAGIA')
c.setAuthor('PELAGIA')
cream='#FFF6E9';ice='#C2DFE8';peach='#FFB18C';blue='#62DBFB';lilac='#CBAAFF'
def text(s,x,y,size=12,font='S',color=ice):
 c.setFont(font,size);c.setFillColor(HexColor(color));c.drawString(x,h-y,s)
def paragraph(s,x,y,width=500,size=12):
 for line in simpleSplit(s,'S',size,width):
  text(line,x,y,size);y+=size*1.52
 return y
def label(s,y,x=48):text(s,x,y,10,'B',peach)
def line(x,y,x2,y2,col='#315062',lw=.8):
 c.setLineWidth(lw);c.setStrokeColor(HexColor(col));c.line(x,h-y,x2,h-y2)
def page(n,sec):
 c.setFillColor(HexColor('#041426'));c.rect(0,0,w,h,fill=1,stroke=0)
 label('P  E  L  A  G  I  A     /     '+sec,49)
 line(48,787,552,787);text('BEWEGUNGSÖKOLOGIE',48,811,9,'B');text('0'+str(n)+'    /    03',503,811,9,'B')
def title(s,y):text(s,47,y,40,'T',cream)
def chunk(s,desc,y):
 text(s,48,y,23,'T',cream);paragraph(desc,48,y+26)
page(1,'GENREENTWURF')
title('Bewegungsökologie',113)
paragraph('Du erfindest eine Bewegung. Die Welt lernt sie, verändert sie und gibt sie weiter. Dein Können zeigt sich darin, was andere Wesen viele Begegnungen später mit deiner Geste anfangen.',48,152,505,14)
c.drawImage('/tmp/film/0050.jpg',48,h-517,504,283.5)
chunk('Der erste Versuch','Zeichne eine kurze Gerade von der goldenen Qualle zur ersten blauen. Lass los. Die zweite Qualle schwimmt deine Gerade von ihrem eigenen Ort aus. Ein einziger Strich kann so den ganzen Bildschirm überqueren.',565)
chunk('Der entscheidende Trick','Zeichne beim zweiten Tauchgang nach rechts und dann nach oben. Schon die Qualle an der Ecke übernimmt beide Teile. Sie kennt das Ende deines Strichs, bevor die erste Qualle dort ankommt. An der Ecke entsteht ein neuer Ast.',684)
c.showPage()
page(2,'SPIELREGELN')
title('Wie eine Geste vererbt wird',111)
paragraph('Jede Bewegung hat eine Form, aber keinen festen Ort. Dieselbe Ecke kann im Riff an ganz verschiedenen Stellen auftauchen.',48,151,505,13)
for i,(caption,col,points) in enumerate([('01    Original',peach,[(0,65),(85,65),(85,0)]),('02    Drehung',lilac,[(0,0),(0,85),(65,85)]),('03    Spiegelung',blue,[(85,65),(0,65),(0,0)])]):
 x=74+i*176;y=212
 for a,b in zip(points,points[1:]):line(x+a[0],y+a[1],x+b[0],y+b[1],col,3)
 for j,(u,v) in enumerate(points):
  c.setFillColor(HexColor([cream,col,col][j]));c.circle(x+u,h-y-v,[6,3,5][j],fill=1,stroke=0)
 text(caption,x-10,332,11,'B',col)
line(48,357,552,357)
chunk('Im Riff zählt die Reichweite','Du hast einen Strich mit begrenzter Länge. Eine violette Qualle dreht ihn um 90 Grad nach rechts. Ihre Nachbarn erben die gedrehte Version. Rosa spiegelt die Bewegung horizontal. Eine gelbe Qualle wartet auf zwei verschiedene Gäste und übernimmt die Geste des zweiten.',399)
chunk('Im Urmeer zählt die Abstammung','Dein Strich wird zu einer Schleife aus 40 Richtungen, die eine Qualle immer wieder durchläuft. Nach zwei grünen Lichtpunkten bekommt sie Nachwuchs. Wenn zwei Farben einander berühren, kann ein Kind den Anfang der einen Geste mit dem Ende der anderen verbinden.',535)
chunk('Ein Experiment für 90 Sekunden','Setze eine enge Schleife an eine Futterstelle. Zeichne dann eine lange Gerade durch denselben Ort. Erreicht eine gemischte Linie die zehnte Generation? Pausiere, tippe auf ein Tier und gehe in seinem Stammbaum zurück. Wo ist die erste Kurve deiner Schleife geblieben?',667)
c.showPage()
page(3,'ÜBERTRAGBARKEIT')
title('Was macht das zum Genre?',111)
paragraph('Drei Regeln bilden den Kern. Du gestaltest selbst eine Bewegung. Andere Akteure übernehmen und verändern sie. Der Erfolg hängt davon ab, wie sich diese Bewegung über mehrere Träger hinweg ausbreitet.',48,151,503,13)
label('ZWEI WEITERE SPIELIDEEN    /    KONZEPTE',254)
chunk('01   Die Stadt tanzt','Auf einem Platz beginnt ein Tänzer mit deiner Schrittfolge. Bei jeder Begegnung übernimmt ein Passant den Rhythmus und ersetzt einen Schritt durch eine eigene Bewegung. Auf Treppen werden Schritte zu Sprüngen. In Gassen rücken die Tänzer zusammen.',297)
paragraph('Du willst zwei getrennte Viertel zum selben Takt tanzen lassen. Ein kompliziertes Solo beeindruckt den Platz. Eine einzige gut gesetzte Pause schafft es vielleicht über die Brücke.',48,403)
line(48,478,552,478)
chunk('02   Die letzte Fähre','Zwei Menschen zeichnen abwechselnd Flugmanöver in einen Archipel aus schwebenden Inseln. An jeder Anlegestelle lernen die dort wartenden Gleiter das Manöver. Starker Wind verbiegt die Kurve und die nächste Flotte erbt diese Abweichung.',520)
paragraph('Ihr müsst einander auf halber Strecke treffen. Wer den eigenen Weg verkürzt, nimmt der anderen Flotte womöglich genau den Umweg, den sie später braucht.',48,630)
line(48,703,552,703)
text('Die Frage hinter jedem Zug',48,735,17,'T',peach)
text('Was passiert, wenn jemand anderes das auch tut?',48,764,22,'T',cream)
c.showPage();c.save()

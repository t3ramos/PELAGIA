# PELAGIA spielen und weiterentwickeln

[Zur Projektseite](../README.md) · [Feldbuch](../Bewegungsoekologie.pdf) · [Aufgaben](../AUFGABEN.md) · [Hinweise für Agents](../AGENTS.md)

Du kannst [direkt im Browser spielen](https://t3ramos.github.io/PELAGIA/) oder [PELAGIA.html](../PELAGIA.html) herunterladen und offline öffnen. Die folgenden Werkzeuge brauchst du nur für die Arbeit am Projekt.

## Was die Quallen erben

Zeichne ab dem hellen Ring. Beim ersten Kontakt erbt eine Qualle die **ganze** Bewegung und setzt sie an ihrem eigenen Ort an. Die geerbte Figur enthält auch den Teil, den du nach der Berührung gezeichnet hast. Ein Seeigel oder der Rand stoppt die betroffene Qualle. Ein bereits gewecktes Tier schwimmt selbstständig weiter.

| Qualle | Bewegung |
| --- | --- |
| Blau | Wiederholt die Figur unverändert. |
| Violett | Dreht die Figur um eine Vierteldrehung nach rechts. |
| Gelb | Wartet auf zwei verschiedene Quallen. Der zweite Kontakt bestimmt die Figur. Ein halber Ring zeigt den ersten Kontakt. |
| Rosa | Vertauscht im Querformat links und rechts. Im gedrehten Hochformat vertauscht sie oben und unten. |
| Mint | Dreht die Figur um eine Vierteldrehung nach links. |
| Eisblau | Beginnt am Ende der Figur und liest jeden Abschnitt in umgekehrter Richtung. |

Die Spielhilfe zeigt dir unter **Quallen** jede Verwandlung an derselben Ecke. Im Spielfeld kannst du vor dem Zeichnen die Tiere antippen. Während der Wiedergabe hält ein Tipp die Bewegung an und zeigt, von wem die Qualle ihren Strich geerbt hat. Über den Zeitregler kannst du die Szene untersuchen. **Ergebnis** kürzt das Schwimmen ab.

## Reise und Wertung

Alle 36 Tauchgänge sind im Archiv frei anwählbar. Jede der neun Regionen umfasst vier Tauchgänge. Beim ersten Besuch erscheint eine Infoseite. **Riffwissen** öffnet sie erneut. Die Wissensfrage ist freiwillig. Falsche Antworten dürfen korrigiert werden.

Die Uhr startet mit der ersten Berührung am Ring, dem ersten gesetzten Punkt oder dem ersten Schritt des Fadenkreuzes. Sie läuft auch zwischen Fehlversuchen. **Neu** verwirft den Strich und behält die bisherige Zeit. Für einen frischen Lauf wähle den Tauchgang im Archiv erneut oder nach dem Erfolg **Nochmal**. Die Uhr pausiert während des automatischen Schwimmens, in Dialogen und in ausgeblendeten Tabs.

Die Wertung verwendet ganze Hundertstelsekunden. Genau auf der Zielzeit erhältst du die höhere Medaille. Die Stoppuhr öffnet die beiden Schwellen für Gold und Silber. Jede langsamere Lösung erhält Bronze. Unter **Bestzeiten** kannst du die fünf schnellsten Lösungen erneut abspielen. Bei Zeitgleichheit zählen zuerst die wenigsten Versuche, dann die kürzeste Strecke. „Spur“ kennzeichnet einen Lauf mit eingeblendeter Lösungshilfe. Die kürzeste Geste pro Tauchgang bleibt unabhängig von der schnellsten gespeichert.

Nach einem Erfolg öffnet sich die Auswertung. **Weiter** führt zum nächsten Tauchgang. An den Aktgrenzen wechselt die Beschriftung zu **Zu Akt II**, **Zu Akt III** und **Auftauchen**. Wenn du das Fenster schließt, erreichst du es über **Ergebnis** erneut.

Im **Pokalmenü** siehst du die zwölf Erfolge, ihren Fortschritt und deine Belohnungen. Eine gesperrte Form oder Farbe verrät dir beim Antippen, wie du sie bekommst. Aussehen und Farbe deiner Startqualle ändern weder die Bewegung noch die Reichweite.

## Urmeer

Zeichne zwei Bahnen, die sich kreuzen. Jede Qualle wiederholt ihre Geste als Folge von 40 Richtungen. Zwei grüne Nahrungspunkte ermöglichen ein Kind. Treffen sich zwei Farben, kann eine neue Linie den Anfang einer Geste und das Ende der anderen erben. Der Wechsel ist im **Stammbaum** durch einen weißen Punkt markiert.

Eine gemischte Linie soll in 90 Sekunden Generation zehn erreichen. Die Futterverteilung wechselt nach 30 und 60 Sekunden. Du hast anfangs drei Striche. Ein Strich wächst in sieben Sekunden nach. Mit **Pause** kannst du eine Qualle auswählen. **Geste speichern** legt eine Bewegung in **Saat** ab. Dort findest du auch deine kürzesten Lösungen und kannst eine neue Runde mit allen Gesten beginnen.

Die Zuchtregeln sind ein Spielmodell. Die Sachtexte in den Riffporträts beziehen sich auf reale Lebensräume. Die zugehörigen Quellen stehen im Spiel, im Feldbuch und in [reefs.json](reefs.json).

## Riffeditor

Wähle **Eigenes Riff**. Setze mit den Werkzeugen Quallen und Seeigel ins freie Wasser oder ziehe vorhandene Tiere an einen neuen Ort. Der Editor begrenzt die Anordnung auf insgesamt 40 Objekte. Auch unlösbare Entwürfe sind möglich. Prüfe deinen Entwurf mit **Spielen**.

Jede Anordnung hat ihre eigene Wertung. Die Goldgrenze beginnt bei einer Sekunde für den Start und ein Ziel. Jede weitere Qualle bringt 0,10 Sekunden, jede Sonderfähigkeit und jeder Seeigel zusätzlich 0,15 Sekunden. Die Obergrenze für Gold beträgt 5,20 Sekunden. Silber reicht bis zur dreifachen Goldzeit. Die Kampagnenstatistik zählt nur die 36 festen Tauchgänge.

**Riff teilen** erzeugt einen kopierbaren Code. **Tauchgänge → Riff laden** öffnet einen Code oder eine Vorschau der letzten zwölf gelösten eigenen Riffe mit ihren jeweiligen Bestzeiten. Das Laden ersetzt den Entwurf und lässt sich im Editor rückgängig machen. Ältere Codes mit `PEL1-` funktionieren weiter. Linksdrehung und Rücklauf verwenden `PEL2-`. Das [Feldbuch](../Bewegungsoekologie.pdf) enthält auf Seite 10 das Bonus-Riff „Die Treppe“.

## Steuerung

| Eingabe | Funktion |
| --- | --- |
| Ziehen mit Maus, Touch oder Stift | Eine freie Geste zeichnen |
| Einstellungen → Punkt für Punkt | Ecken antippen, mit **Zurück** korrigieren, mit **Los** starten |
| Tab bis zum Spielfeld, dann Pfeiltasten | Fadenkreuz bewegen, mit Umschalttaste in kleinen Schritten |
| Leertaste, Rücktaste, Eingabe | Ecke setzen, letzte Ecke löschen, Bewegung starten |
| R oder H | Strich zurücksetzen oder Lösungsspur umschalten |
| Leertaste bei fokussiertem Spielfeld während der Wiedergabe | Pause oder Fortsetzen |
| ← und → während der Wiedergabe | Zwischen den Kontakten springen |
| Strg oder Cmd mit Z, Umschalt+Z oder Y | Im Editor rückgängig machen oder wiederherstellen |
| M oder Esc | Ton umschalten oder zurückgehen |

Die Einstellungen bieten getrennte Lautstärken für Meeresklang und Spieltöne, stärkeren Kontrast, ruhigere Bewegung und die Anzeige des letzten Fehlversuchs.

## Lokale Daten

Das Spiel lädt keine Ressourcen nach. Nur das bewusste Öffnen eines Quellenlinks führt zu einer externen Seite. Es gibt keine Konten, Telemetrie oder Online-Rangliste.

Das Spiel liest die bisherigen Schlüssel `pelagia`, `reef` und `pelagiaSeed`. Neu sind `pelagiaLog`, `pelagiaHybrid` und `pelagiaOptions`. Frühere gültige Lösungen bleiben ohne erfundene Zeit im Archiv. Bei lokal geöffneten HTML-Dateien kann der Speicher vom Browser, Datenschutzmodus und Dateipfad abhängen.

- **Einstellungen → Spielstand → Datei sichern** exportiert Fortschritt, Gesten, Zeiten, Erfolge, Aussehen und den Riffentwurf in eine JSON-Datei. Ton und Bedienung bleiben gerätespezifisch.
- **Datei öffnen** prüft die gespeicherten Lösungen in der Simulation. Beim Zusammenführen bleiben jeweils die kürzesten Gesten und die fünf schnellsten Zeiten erhalten. Ob Entwurf, gespeicherte Geste und Aussehen übernommen werden, entscheidest du einzeln.
- Wenn der Browser die Speicherung blockiert, funktioniert das Spiel im Arbeitsspeicher. Sichere deinen Stand vor dem Schließen als Datei.

## Build und Tests

Führe die Befehle in diesem Verzeichnis aus. Für den Build genügt Python 3 mit Standardbibliothek. Die Logiktests benötigen Node.js ab Version 20.

```sh
python3 build.py
python3 build.py --check
node check.cjs
node test.cjs
```

Der kurze Check löst alle Tauchgänge. Die Standardsuite prüft zusätzlich Kontakte, Vererbung, Abweichungen vom Lösungspfad, Urmeer-Verläufe und eingebettete Inhalte.

### GitHub Pages

Die Webfassung startet direkt im Spiel. Sie enthält dieselbe Spiellogik und dieselben eingebetteten Grafiken wie die herunterladbare Datei. Für geteilte Links kommen eine Kurzbeschreibung und das Titelbild hinzu. Spielstände der lokalen Datei und der Website sind getrennt. Zum Wechsel kannst du eine Sicherung über **Einstellungen → Spielstand** übertragen.

```sh
python3 build.py --check
python3 pages.py
python3 pages.py --check
```

In `.render/pages/` liegen ausschließlich `index.html`, `Titelbild.jpg` und `.nojekyll`. Die leere Datei `.nojekyll` sorgt dafür, dass GitHub die Dateien direkt ausliefert. Die Befehle arbeiten lokal. Für eine Veröffentlichung verwende den separaten Branch `gh-pages` von `t3ramos/PELAGIA`.

Du kannst das Ausgabeverzeichnis an beide Aufrufe von `pages.py` anhängen, etwa den Pfad zu einem eigenen Git-Worktree für `gh-pages`. Prüfe vor dem Commit die drei Dateien und den aktiven Branch. Als Quelle in **Settings → Pages** dient **Deploy from a branch → gh-pages → / (root)**. Kontrolliere nach dem Veröffentlichen in einem frischen Browserprofil ohne GitHub-Anmeldung, ob der erste Tauchgang und die Rückkehr zum Spielstand funktionieren.

### Browserprüfungen

Für die Browserprüfungen brauchst du Playwright und Chromium. Die Versionen der Entwicklungswerkzeuge stehen in `package-lock.json`. Bei vorhandenem Chromium unter `/usr/bin/chromium` oder einem expliziten Pfad in `CHROMIUM` entfällt der Browserdownload.

```sh
npm ci
npx playwright install chromium
node test.cjs --browser
node tests/performance.cjs
npm run check:format
```

Die Browsersuite verwendet isolierte Profile und lokale Testdaten. Sie prüft die ganze Kampagne per Maus und emulierter Touch-Eingabe, das Spiel ohne Netzwerk, die Bestenlisten, das Archiv, das Urmeer und die Rückkehr vom Editor. Die Layoutprüfung umfasst 37 Fenstergrößen. Für Screenshots setze `PELAGIA_SHOTS` auf ein lokales Ausgabeverzeichnis, etwa `.render/tests`. Die optionale Leistungsmessung eignet sich zum Vergleich auf demselben Gerät.

Für einen zusätzlichen Test mit Firefox und WebKit kannst du die entsprechenden Testbrowser installieren. Er prüft das Startbild, die Eingabe per Maus, den Punktmodus im Hochformat, alle 36 Ergebnisfenster, das erneute Laden und den Übergang ins Urmeer.

```sh
npx playwright install firefox webkit
npm run test:engines
npm run test:engines -- --file
```

Der erste Durchgang liefert die HTML-Datei im Speicher unter einer lokalen Adresse aus. Der zweite öffnet sie direkt vom Dateisystem wie nach einem Download. Im Dateitest blockiert der Testbrowser alle HTTP- und HTTPS-Anfragen. Mit `node tests/compatibility.cjs --file webkit` kannst du eine einzelne Engine prüfen. Für Firefox verwende `firefox` am Ende des Befehls.

### Wo ändere ich was?

| Bereich | Dateien |
| --- | --- |
| Geometrie, Räume und Kontaktfolge | [engine.js](engine.js), [reefs.json](reefs.json), [journey.js](journey.js) |
| Spielablauf und Steuerung | [game.js](game.js), [interface.js](interface.js), [drawing.js](drawing.js), [playback.js](playback.js), [editor.js](editor.js) |
| Zeiten, Speicher und Sammlung | [records.js](records.js), [podium.js](podium.js), [collection.js](collection.js), [storage.js](storage.js) |
| Urmeer und Stammbaum | [evolution.js](evolution.js), [lab.js](lab.js), [ancestry.js](ancestry.js) |
| Quallen, Effekte und Ton | [art.js](art.js), [render.js](render.js), [effects.js](effects.js), [audio.js](audio.js) |
| Oberfläche | [page.html](page.html), [style.css](style.css), [help.js](help.js), [settings.js](settings.js) |
| Produktion und Prüfung | [build.py](build.py), [pages.py](pages.py), [media](media/), [tests](tests/), [release.py](release.py) |

## Trailer, Feldbuch und Paket

Die drei WebP-Dateien enthalten je drei eigens generierte Unterwasserillustrationen. Die Gestaltung ist eine künstlerische Annäherung an die beschriebenen Lebensräume. Die Quallen und ihre Spuren entstehen im Canvas. Die vorbereitete Hintergrundgrafik `ocean.jpg` lässt sich optional mit `python3 ocean.py` neu berechnen. Die erzeugten Spielmedien enthalten keine heruntergeladenen Film- oder Musiksequenzen.

Für die Produktion brauchst du zusätzlich Python ab 3.11 mit den Paketen in `requirements-media.txt`, FFmpeg mit libx264, ffprobe, Open Sans und Liberation Serif. Das Feldbuch sucht unter `/usr/share/fonts/truetype` die Unterordner `open-sans` und `liberation`. Der Basispfad lässt sich mit `PELAGIA_FONTS` ändern. Für die Dateien unter `.render/` solltest du rund 1 GB freien Platz haben. Mit `PELAGIA_MEDIA` kannst du ein anderes lokales Verzeichnis wählen.

```sh
python3 -m pip install -r requirements-media.txt
python3 build.py
node film.cjs --stills
node film.cjs
python3 score.py
python3 encode.py
node media/book-assets.cjs
python3 booklet.py
node media/screens.cjs
python3 verify-media.py --staged
python3 release.py --media
python3 verify-media.py
node tests/offline.cjs --pdf
python3 release.py --check
```

Die Vorschau landet separat unter `.render/preview/`. Der vollständige Trailer verwendet 1.560 Bilder und eine eigene Stereokomposition. Die Beispielszenen spielen vorbereitete Gesten in der Spielsimulation ab. Die Bildfolge im Urmeer ist abschnittsweise beschleunigt. Das Feldbuch übernimmt Fragen, Zielzeiten, Erfolge und Abbildungen aus demselben Build.

`release.py --media` übernimmt die geprüften Medien und baut das ZIP neu. `python3 release.py` verwendet die bereits vorhandenen Medien. `--check` vergleicht jeden Archiveintrag mit den Projektdateien und gibt die SHA-256-Prüfsummen aus. Die Auswahl der enthaltenen Dateien ist in [release.py](release.py) festgelegt.

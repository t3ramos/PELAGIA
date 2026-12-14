# PELAGIA · Arbeitsstand

## Stand vom 14. Dezember 2026

Die drei Akte mit 36 Tauchgängen sind fertig. [Spiel](PELAGIA.html), [Trailer](PELAGIA.mp4), [Feldbuch](Bewegungsoekologie.pdf) und [Paket](PELAGIA-Paket.zip) liegen auf `main`. Die [Testanleitung](pelagia/README.md#build-und-tests) beschreibt, wie sich die Prüfungen wiederholen lassen.

## Öffentliche Fassung

[PELAGIA spielen](https://t3ramos.github.io/PELAGIA/) · [GitHub-Repository](https://github.com/t3ramos/PELAGIA) · [Anleitung für GitHub Pages](pelagia/README.md#github-pages)

## Geplant für den nächsten Praxistest

- [ ] Auf einem echten iPhone und einem Android-Gerät Hochformat, Drehung beim Zeichnen und Spielstandexport prüfen.
- [ ] Mit neuen Spielern auswerten, welche Gold- und Silbergrenzen bei Freihand- und Punkteingabe zu leicht oder zu schwer sind.

Die beiden Praxistests sind Vorschläge für die nächste Runde. Die automatisierten Touch-Tests verwenden emulierte Geräte.

## Erledigt

### Reise und Spielgefühl

- [x] Alle zwölf ursprünglichen Tauchgänge in Akt I erhalten und die Reise um die Akte II und III auf 36 Tauchgänge erweitert.
- [x] Linksdrehung und Rücklauf als neue Bewegungsregeln eingeführt.
- [x] Neun Unterwasserlandschaften mit bebilderten Infoseiten, Quellen und freiwilligen Wissensfragen erstellt.
- [x] Hochformatansicht mit passenden Koordinaten und Richtungsangaben eingeführt.
- [x] Freihandstriche stabilisiert, Punktmodus und Tastatureingabe ergänzt.
- [x] Zeitlupe, Zeitregler und Anzeige der Kontakte eingebaut. Abbrüche an Seeigeln und fehlende Kontakte markiert.
- [x] Darstellung großer Schwärme optimiert und mit der bisherigen Fassung verglichen.

### Fortschritt und Werkzeuge

- [x] Zeitmessung ab dem ersten Strich und fünf lokale Bestzeiten pro Tauchgang mit wiederholbaren Gesten umgesetzt.
- [x] Bronze, Silber und Gold sowie ein Ergebnisfenster mit direktem Wechsel ins nächste Riff und Abstand zur nächsten Medaille eingebaut.
- [x] Zwölf Erfolge mit freischaltbaren Quallenformen und Leuchtfarben umgesetzt.
- [x] Im Urmeer die tatsächlich vererbten Abschnitte dargestellt und den Rekord für gemischte Linien ergänzt.
- [x] Verschieben, Rückgängig und Wiederherstellen im Riffeditor sowie Import älterer Riffcodes ermöglicht.
- [x] Meeresklang und Spieltöne getrennt regelbar gemacht. Kontrast und reduzierte Bewegung ergänzt.
- [x] Lokalen Spielstand als Datei exportierbar und mit anderen Spielständen zusammenführbar gemacht.
- [x] Hinweise für die Arbeit im Repository in `AGENTS.md` hinterlegt.
- [x] Eigene Riffe separat gewertet und eine Auswahl der letzten zwölf gelösten Entwürfe mit Vorschau und Wiederholung ergänzt.
- [x] Doppelte Zeiten beim erneuten Zusammenführen desselben Spielstands verhindert.

### Medien und Projektpflege

- [x] Einen 52 Sekunden langen Full-HD-Trailer mit Spielsimulation, Infoseite, freigeschalteten Formen, Urmeer und eigens komponierter Stereomusik erstellt.
- [x] Für das Video drei Kodierungen verglichen. Eine Kodierung in zwei Durchgängen hält den Download klein und bewahrt die feinen Fäden der Quallen.
- [x] Titelbild, vier Bildschirmfotos und die GitHub-Projektseite aktualisiert.
- [x] Das zwölfseitige Feldbuch mit sechs Bewegungsregeln, neun Riffporträts, Quellen, Medaillenzielen, Bonus-Riff und Selbsttest neu erstellt.
- [x] Quellcode einheitlich formatiert, Tests in einem Verzeichnis gesammelt und Entwicklungswerkzeuge mit Versionsangaben hinterlegt.

### Prüfungen

- [x] Alle 36 Tauchgänge per Maus und emulierter Touch-Eingabe im Browser durchgespielt.
- [x] Medaillengrenzen, Pausen, Bestenliste, Spielstandübernahme, Tastatureingabe, Editor und Kreuzungen geprüft.
- [x] 28.800 Abwandlungen der Lösungsgesten simuliert und das Verhalten bei kleinen Fingerbewegungen geprüft.
- [x] Alle 36 Tauchgänge in 37 Fenstergrößen auf abgeschnittene Bedienelemente und Überschneidungen geprüft.
- [x] Im Offline-Test alle zwölf Erfolge, das Laden des Codes aus der PDF sowie die Speicherfunktion geprüft.
- [x] Die Uhr des Urmeers auf exakt 5.400 Simulationsschritte gestellt und zwölf reproduzierbare Runden geprüft.
- [x] Firefox und WebKit mit Maus, Punktmodus im Hochformat, 36 Ergebnisfenstern, Archiv, Sammlung und gespeichertem Fortschritt geprüft.
- [x] Die große Qualle auf der Startseite bereits beim ersten Bild in WebKit sichtbar gemacht.
- [x] Alle zwölf PDF-Seiten, 31 interne Verweise, 13 Quellenlinks und die Zielzeiten geprüft.
- [x] Paket entpackt, Quellen geprüft und Spiel sowie ZIP bytegenau aus der entpackten Kopie reproduziert.
- [x] Alle 1.560 Einzelbilder des fertigen Trailers dekodiert und Tonspur sowie Bildformat geprüft.
- [x] Die einzelne HTML-Datei in Firefox und WebKit direkt vom Dateisystem geöffnet. Alle 36 Ergebnisfenster und gespeicherten Zeiten bei gesperrten Webanfragen geprüft. Den Test mit `--file` wiederholbar gemacht.
- [x] Spiel, Medien und Paket auf `main` im damals privaten Repository `t3ramos/PELAGIA` hochgeladen und alle 73 Dateien anhand ihrer Git-Prüfsummen verglichen.

### Öffentliche Spielseite

- [x] Vor der Veröffentlichung die vier bisherigen Commits samt ZIP-Inhalten auf Zugangsdaten und persönliche Spielstände geprüft. Keine Treffer gefunden.
- [x] Den separaten Branch `gh-pages` mit dem Spiel als `index.html`, Titelbild und `.nojekyll` auf GitHub bereitgestellt.
- [x] Unter dem lokal nachgebildeten Projektpfad `/PELAGIA/` mit Firefox und WebKit alle 36 Ergebnisfenster, Spielstände und die emulierte Touch-Bedienung in WebKit geprüft.
- [x] Die Umstellung von [t3ramos/PELAGIA](https://github.com/t3ramos/PELAGIA) auf öffentlich am 14. Dezember in GitHub bestätigt.
- [x] Den [erfolgreichen Pages-Build](https://github.com/t3ramos/PELAGIA/actions/runs/49286353269) und die öffentliche HTML-Datei des Branches `gh-pages` anhand der SHA-256-Prüfsumme verifiziert.
- [x] Das Titelbild der Projektseite und die Schaltfläche „Jetzt spielen“ mit der öffentlichen Fassung verlinkt.
- [x] Die öffentliche Seite ohne Anmeldung in frischen Chromium-Profilen mit Maus und emulierter Touch-Eingabe getestet. Nach dem ersten Tauchgang funktionierten der Wechsel zu „Zwei Arme“, das erneute Laden der Bestzeit und die Wiederholung ohne doppelten Eintrag.

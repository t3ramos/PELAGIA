# PELAGIA

[![Eine goldene Qualle zieht leuchtende Fäden durchs Wasser. Zum Trailer von PELAGIA](Titelbild.jpg)](PELAGIA.mp4)

**[Spiel herunterladen](PELAGIA.html)** · **[Trailer · 52 s](PELAGIA.mp4)** · **[Feldbuch · 12 Seiten](Bewegungsoekologie.pdf)** · **[Komplettpaket](PELAGIA-Paket.zip)**

Zeichne eine Bewegung. Die erste Qualle gibt sie bei der Berührung vollständig weiter. Die nächste beginnt am eigenen Ort. Was passiert mit deiner Ecke, wenn eine Qualle sie dreht, eine zweite sie spiegelt und eine dritte sie vom Ende her liest?

## Dein erster Tauchgang

1. Öffne [PELAGIA.html](PELAGIA.html) in GitHub und lade die Datei über das Downloadsymbol herunter. Öffne die gespeicherte HTML-Datei in einem aktuellen Browser. Sie enthält das ganze Spiel.
2. Wähle **Eintauchen** und lies das kurze Riffporträt. Ziehe von der Qualle im hellen Ring zur ersten blauen Qualle und lass los.
3. Beobachte, wie der Schwarm aufwacht. Im Ergebnisfenster kannst du gleich **Weiter** wählen, die Zeit verbessern oder die Bewegung in Zeitlupe untersuchen.

Du spielst offline mit Maus, Touch, Stift oder Tastatur. Falls du lieber einzelne Ecken setzt, aktiviere **Punkt für Punkt** in den Einstellungen.

| Riffwissen | Die Spirale | Ergebnis | Deine Qualle |
| --- | --- | --- | --- |
| [![Infoseite zum Great Blue Hole](vorschau/Riffwissen.jpg)](vorschau/Riffwissen.jpg) | [![Bewegung durch den Kelpwald](vorschau/Spirale.jpg)](vorschau/Spirale.jpg) | [![Goldmedaille mit Zeit und Belohnungen](vorschau/Medaille.jpg)](vorschau/Medaille.jpg) | [![Freigeschaltete Kronenform](vorschau/Sammlung.jpg)](vorschau/Sammlung.jpg) |

## 36 Tauchgänge in drei Akten

| Akt | Die Reise führt dich zu | Was du ausprobierst |
| --- | --- | --- |
| I · Im Sonnenlicht | Great Barrier Reef, Kelpwald von Monterey, Great Blue Hole | Die zwölf ursprünglichen Tauchgänge mit Drehung, Spiegelung und Doppelkontakt |
| II · Im Zwielicht | Schwarzkorallen von Hawaiʻi, Røstrevet, Davidson Seamount | Die mintfarbene Qualle dreht nach links. Kombiniere beide Drehrichtungen. |
| III · In der Tiefe | Galápagos-Rift, McMurdo-Sund, Marianengraben | Die eisblaue Qualle schwimmt die geerbte Geste rückwärts. |

Jeder der neun Lebensräume hat ein eigenes Panorama, eine kurze Geschichte, Quellen und eine freiwillige Wissensfrage. Alle Akte sind über **Tauchgänge** direkt erreichbar.

- **Bestzeiten** speichert die fünf schnellsten Lösungen je Tauchgang. Die Uhr zählt ab dem ersten Strich und läuft zwischen Fehlversuchen weiter. Während die Quallen schwimmen, in Menüs und bei ausgeblendetem Tab pausiert sie. Jede Lösung verdient Bronze, Silber oder Gold.
- **Erfolge** im Pokalmenü schalten neue Formen und Farben für deine Startqualle frei. Mit zwölf Erfolgen stehen dir sechs Formen und acht Leuchtfarben zur Verfügung.
- **Urmeer** lässt deine Gesten in einer 90-Sekunden-Runde aufeinandertreffen. Schafft es eine gemischte Linie bis in die zehnte Generation? Der Stammbaum zeigt, welcher Teil von welchem Elterntier stammt.
- **Eigenes Riff** öffnet den Editor. Entwirf eine Anordnung, löse sie und gib ihren Code weiter. Ein Bonus-Riff findest du auf Seite 10 des [Feldbuchs](Bewegungsoekologie.pdf).

## Spielstand mitnehmen

Alle Zeiten und Gesten bleiben lokal. Über **Einstellungen → Spielstand → Datei sichern** kannst du sie vor einem Browserwechsel oder dem Verschieben der HTML-Datei mitnehmen. **Datei öffnen** führt gespeicherte Ergebnisse zusammen. Die ausgehenden Quellenlinks benötigen nur dann Internet, wenn du sie öffnest.

## Im Repository

Die [Spielanleitung und Build-Hinweise](pelagia/README.md) erklären die Regeln, Testbefehle und die Produktion der Medien. [AUFGABEN.md](AUFGABEN.md) hält Ergebnisse und geplante Arbeiten fest. [AGENTS.md](AGENTS.md) beschreibt die Arbeit am Projekt.

Für den Spiel-Build und die Logiktests genügen Python 3 und Node.js.

```sh
cd pelagia
python3 build.py
node test.cjs
```

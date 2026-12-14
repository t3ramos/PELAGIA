# PELAGIA

[![Eine goldene Qualle zieht leuchtende Fäden durchs Wasser. PELAGIA im Browser spielen](Titelbild.jpg)](https://t3ramos.github.io/PELAGIA/)

**[Jetzt spielen](https://t3ramos.github.io/PELAGIA/)** · [Offline spielen](PELAGIA.html) · [Trailer · 52 s](PELAGIA.mp4) · [Feldbuch · 12 Seiten](Bewegungsoekologie.pdf) · [Komplettpaket](PELAGIA-Paket.zip)

Zeichne eine Bewegung. Die erste Qualle gibt sie bei der Berührung vollständig weiter. Die nächste beginnt am eigenen Ort. Was passiert mit deiner Ecke, wenn eine Qualle sie dreht, eine zweite sie spiegelt und eine dritte sie vom Ende her liest?

## Dein erster Tauchgang

1. Öffne [PELAGIA](https://t3ramos.github.io/PELAGIA/) im Browser. Du brauchst kein Konto.
2. Wähle **Eintauchen** und lies das kurze Riffporträt. Ziehe von der Qualle im hellen Ring zur ersten blauen Qualle und lass los.
3. Beobachte, wie der Schwarm aufwacht. Im Ergebnisfenster kannst du gleich **Weiter** wählen, die Zeit verbessern oder die Bewegung in Zeitlupe untersuchen.

Du spielst mit Maus, Touch, Stift oder Tastatur. Falls du lieber einzelne Ecken setzt, aktiviere **Punkt für Punkt** in den Einstellungen.

Für unterwegs kannst du [PELAGIA.html](PELAGIA.html) über das Downloadsymbol auf GitHub herunterladen und direkt im Browser öffnen. Die Datei enthält das ganze Spiel und funktioniert offline.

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

Alle Zeiten und Gesten bleiben lokal. Die Website und die heruntergeladene Datei haben getrennte Spielstände. Unter **Einstellungen → Spielstand → Datei sichern** kannst du deinen Stand exportieren und ihn mit **Datei öffnen** in die andere Fassung übernehmen. Das funktioniert auch beim Wechsel des Browsers oder Geräts.

## Im Repository

Die [Spielanleitung und Build-Hinweise](pelagia/README.md) erklären die Regeln, Testbefehle und die Produktion der Medien. [AUFGABEN.md](AUFGABEN.md) hält Ergebnisse und geplante Arbeiten fest. [AGENTS.md](AGENTS.md) beschreibt die Arbeit am Projekt.

Für den Spiel-Build und die Logiktests genügen Python 3 und Node.js.

```sh
cd pelagia
python3 build.py
node test.cjs
```

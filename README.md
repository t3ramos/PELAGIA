# PELAGIA

[![PELAGIA – Ein Ozean lernt. Zum Trailer](Titelbild.jpg)](PELAGIA.mp4)

Zeichne eine Bewegung für eine Qualle. Jede Berührung gibt sie weiter. Erkunde zwölf Riffe, beobachte im Urmeer, wie sich zwei Gesten über Generationen vermischen, oder entwirf ein eigenes Riff.

**[Spiel](PELAGIA.html)** · **[Trailer · 31 Sekunden](PELAGIA.mp4)** · **[Genrekonzept](Bewegungsoekologie.pdf)** · **[Komplettpaket](PELAGIA-Paket.zip)**

## Spielen

Lade [PELAGIA.html](PELAGIA.html) über das Download-Symbol in der Dateiansicht herunter und öffne die Datei im Browser. Eine Installation ist nicht nötig. Das Spiel funktioniert offline mit Maus oder Touch. Auf dem Smartphone empfiehlt sich das Querformat.

Wähle **Eintauchen** und ziehe von der goldenen Qualle zur ersten blauen. Lass los, sobald du sie erreichst. Die zweite Qualle schwimmt deinen Strich von ihrem eigenen Startpunkt aus.

## Projekt

Die [Spielanleitung und die Hinweise zum Build](pelagia/README.md) erklären die Modi, die lokale Speicherung und die Tests. Im Ordner [pelagia](pelagia/) liegen der Quellcode, die Tests und die Skripte für Trailer, Musik und Begleitheft.

Um das Spiel aus den Quellen zu erstellen und die zwölf Lösungspfade zu prüfen, genügen Python 3 und Node.js.

```sh
cd pelagia
python3 build.py
node check.cjs
```

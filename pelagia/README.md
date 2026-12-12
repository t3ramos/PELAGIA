# PELAGIA

Öffne die Datei **PELAGIA.html** in einem aktuellen Browser. Das Spiel funktioniert offline. Alle Grafiken und Klänge sind eingebettet oder entstehen während des Spiels. Auf dem Smartphone bietet das Querformat mehr Platz zum Zeichnen.

## Erste Runde

1. Wähle **Eintauchen**. Ziehe von der goldenen Qualle zur ersten blauen und lass los. Jede geweckte Qualle wiederholt die gesamte Geste an ihrem eigenen Ort.
2. Versuche im zweiten Riff eine Ecke. Der Startpunkt leuchtet weiter. Du kannst direkt wieder dort anfangen. **Spur zeigen** blendet eine mögliche Lösung ein.
3. Wähle nach einem Erfolg **Urmeer** und tippe ins Wasser. Deine Lösung beginnt zu schwimmen. Zeichne einen zweiten Weg durch die erste Bahn. Treffen sich die Tiere, können sie ihre Bewegungen miteinander kreuzen.
4. Eine gemischte Linie soll in 90 Sekunden die zehnte Generation erreichen. Drücke **Pause** und tippe auf eine Qualle, um die Bewegung ihrer Vorfahren zu sehen. **Saat** enthält deine kürzesten Lösungen und eine speicherbare Geste aus dem Stammbaum.
5. Mit **Eigenes Riff** platzierst du Quallen und Seeigel. Der Editor lässt auch unlösbare Anordnungen zu. Prüfe dein Riff über **Spielen**. Unter **Riff teilen** bekommst du einen Textcode, den andere über **Tauchgänge → Riff laden** einsetzen können.

Das Fragezeichen erklärt die Regeln des aktuellen Modus. M schaltet den Ton um. R beginnt einen Tauchgang neu, H zeigt die Lösungsspur. Das Quallensymbol führt zurück zur Startseite.

## Speicher

Bestwerte, der letzte Entwurf und die zuletzt ausgewählte Stammbaumgeste bleiben im lokalen Browserspeicher, sofern verfügbar. Es gibt keine Serververbindung. Bei lokal geöffneten Dateien hängt die Speicherung von Browser, Pfad und Datenschutzmodus ab. Speichere den Riffcode separat, bevor du den Entwurf ersetzt.

## Quelltext

Im Verzeichnis `pelagia` führt `python3 build.py` alle Module zur eigenständigen Datei `../PELAGIA.html` zusammen. Für den Build genügt Python 3 mit Standardbibliothek. Die bereits enthaltene Hintergrundgrafik lässt sich optional mit `python3 ocean.py` neu berechnen. Dafür werden NumPy, SciPy und Pillow benötigt.

- `engine.js` berechnet die ersten Kontakte in zeitlicher Reihenfolge und enthält die zwölf Tauchgänge.
- `evolution.js` simuliert Vererbung und Nahrung in festen Zeitschritten von 1/60 Sekunde. Eine Bewegung besteht aus 40 Richtungen entlang des gezeichneten Wegs.
- `art.js`, `render.js` und `audio.js` erzeugen Quallen, Spuren, Partikel und Musik.
- `game.js` und `lab.js` verarbeiten Eingaben, Archiv, Editor und Stammbaum.
- `page.html` und `style.css` bilden die Oberfläche.

## Prüfung

Im Verzeichnis `pelagia` testen `node check.cjs`, `node tolerance.cjs` und `node evolve-test.cjs` die Lösungspfade, Abweichungen und zwölf reproduzierbare Urmeer-Runden. Die zusätzlichen Tests `node browser.cjs` und `node touch.cjs` benötigen Playwright und Chromium unter `/usr/bin/chromium`. Sie prüfen Maus- und emulierte Touch-Eingaben. Das Spiel selbst benötigt diese Werkzeuge nicht.

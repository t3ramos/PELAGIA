# An PELAGIA arbeiten

Dieses Repository enthält das vollständige, offline spielbare Spiel, seine Quellen und die dazugehörigen Medien. Die Oberfläche und die Dokumentation sind auf Deutsch. Sprich Spieler mit „du“ an.

## Arbeitsweise

- Lies [AUFGABEN.md](AUFGABEN.md) und die [Build-Anleitung](pelagia/README.md). Halte in der Aufgabendatei den tatsächlichen Stand fest. Trenne laufende Arbeiten, geplante Schritte und überprüfte Ergebnisse.
- Arbeite an den Quellen in `pelagia/`. `PELAGIA.html` ist die Ausgabe von `python3 build.py`. Erzeuge sie nach Änderungen neu. Für das Spielen reicht die lokale HTML-Datei.
- Erhalte die ersten zwölf Tauchgänge, die lokalen Spielstände sowie das Riffcode-Format `PEL1-`. Eingaben aus dem Speicher und aus Dateien müssen vor ihrer Verwendung geprüft werden.
- Die Simulation verwendet immer dasselbe Koordinatensystem. Im Hochformat drehen sich Ansicht, Eingabe, Hilfen und Vorschau gemeinsam. Trenne die logische Bewegung vom Aussehen einer freigeschalteten Qualle.
- Alle Ressourcen für das Spiel gehören ins Offline-Paket. Links zu Quellen dürfen nur auf bewussten Klick geöffnet werden. Übermittle keine gespeicherten Gesten oder Zeiten an externe Dienste.
- Prüfe vor einem angeforderten Upload Ziel und Sichtbarkeit von `t3ramos/PELAGIA`. Ändere die Sichtbarkeit nur auf ausdrücklichen Wunsch. Veröffentliche keine Vorschau auf einem anderen Dienst.
- Die Quellen und das Offline-Paket liegen auf `main`. Der Branch `gh-pages` enthält nur die drei Ausgabedateien aus [pages.py](pelagia/pages.py). Prüfe die Webfassung mit `python3 pages.py --check` und kontrolliere nach einem angeforderten Deployment den Aufruf ohne GitHub-Anmeldung.

## Prüfen

Führe die Befehle im Verzeichnis `pelagia/` aus.

1. `python3 build.py` erzeugt das Spiel. `python3 build.py --check` prüft es gegen die Quellen. `node test.cjs` testet die reine Spiellogik und Inhalte.
2. Prüfe bei Änderungen am Spiel mit `node test.cjs --browser` Maus, Touch, beide Ausrichtungen, Zeitmessung und Spielstände. Der ergänzende Test `node tests/compatibility.cjs` braucht die Playwright-Browser Firefox und WebKit. Prüfe auch das direkte Öffnen der heruntergeladenen Datei mit `node tests/compatibility.cjs --file`. Verwende frische Testprofile.
3. Gleiche bei Änderungen an Umfang, Regeln oder Darstellung den Trailer, das Feldbuch, die Bildschirmfotos und beide READMEs ab. Die Befehlsfolge für die Medien steht in der Build-Anleitung. Kontrolliere gerenderte Seiten und Filmframes auch visuell.
4. Bei neuen Quelldateien prüfe die Modulliste in `build.py` und die Paketliste in `release.py`. Halte das ZIP nach Änderungen an den enthaltenen Dateien aktuell. `python3 release.py --check` vergleicht jeden Eintrag mit dem Projekt. `python3 verify-media.py` prüft Medienformat, PDF und Verweise.
5. Prüfe vor dem Commit `git diff --check` sowie die Liste der geänderten Dateien. Persönliche Spielstände, lokale Abhängigkeiten, Produktionsframes und Zugangsdaten bleiben außerhalb des Repositorys.

Dokumentiere erledigte und geplante Arbeiten in [AUFGABEN.md](AUFGABEN.md). Kennzeichne emulierte Eingaben als solche und ergänze offene Punkte aus der Prüfung.

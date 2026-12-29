# Mein Stadionalbum

Persönliches Album für Stadionbesuche: Tickets, Fotos, Ergebnisse, gesammelte Stadien, Landkarte und Bundesliga-Tabelle. Reines HTML, CSS und JavaScript, ohne Build und ohne Server.

## Auf den Home-Bildschirm

Seite in Safari öffnen, „Teilen“, dann „Zum Home-Bildschirm“. Danach läuft die App im Vollbild und auch ohne Netz.

## Daten

Einträge, Fotos und Tickets liegen nur auf dem Gerät (IndexedDB). Unter „Zahlen“ lässt sich eine Sicherung als ZIP erstellen und wieder einspielen.

**Das Repository ist öffentlich lesbar gedacht: keine Sicherungen, Fotos, Tickets oder andere persönliche Daten hochladen.**

## GitHub Pages

Settings, Pages, „Deploy from a branch“, Branch `main`, Ordner `/ (root)`.

## Dateien

- `app.js`: Ansichten und Bedienung
- `lokal.js`: Speicher auf dem Gerät, Sicherung, Tabelle
- `daten.js`, `data/spiele.json`: Vereine, Stadien, Spiele
- `ergebnisse.js`: neue Spiele und Ergebnisse der laufenden Saison (1. bis 3. Liga, DFB-Pokal), direkt von OpenLigaDB
- `stadien.js`, `modelle.js`, `veltins.js`, `zeichnen.js`: Stadionzeichnungen
- `landkarte.js`: Bundesländer, Flüsse, Seen und Orte der Karte
- `druck.js`: Sammelkarten 10 × 15 cm als druckfertiges Bild
- `edition.js`: sieben besondere Designs dafür, Königsblau nur bei Schalke-Siegen
- `sw.js`: Offline-Betrieb. Bei einer neuen Datei `FILES` ergänzen und die Zahl in `CACHE` erhöhen
- `tests/ablauf.js`: Ablauftest mit Playwright

## Quellen

Landkarte: [Natural Earth](https://www.naturalearthdata.com) (gemeinfrei). Spieldaten: [openfootball](https://github.com/openfootball). Tabelle, Pokal seit 2020/21 und aktuelle Ergebnisse: [OpenLigaDB](https://www.openligadb.de), ersatzweise `data/tabelle.json`. Schriften: Archivo und Caprasimo (SIL Open Font License, `fonts/OFL.txt`, `fonts/Caprasimo-OFL.txt`). PDF-Anzeige: PDF.js (Apache License 2.0).

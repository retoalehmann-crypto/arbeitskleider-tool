# Arbeitskleider-Tierpflege – Zoo Basel

Lokales Werkzeug zur Verwaltung der Arbeitskleider der Tierpflege: Mitarbeiter und Grössen, Lagerbestand pro Grösse, Mindestbestände, Bestellungen mit PDF und E-Mail-Entwurf. Das Tool ist eine einzelne HTML-Datei, läuft ohne Installation und ohne Server. Als Datenbank dient eine Excel-Datei.

## Benutzung

1. `Arbeitskleider-Tool.html` herunterladen und z. B. in einen Ordner `Arbeitskleider` legen.
2. Mit Google Chrome, Microsoft Edge oder einem anderen Chromium-Browser öffnen (Empfehlung: am besten als Verknüpfung auf den Desktop legen).
3. Unter „Daten & Excel“ die Excel-Datenbank öffnen. Die zuletzt verbundene Datei wird beim Start automatisch eingelesen.

## Updates

Die jeweils aktuelle Version liegt in diesem Repository. Im Tool unter „Daten & Excel → Programm-Update“ oder über „Update prüfen“ in der Seitenleiste sucht das Tool nach einer neuen Version (Internet erforderlich), zeigt die Änderungen an und installiert sie auf Knopfdruck. Die Daten bleiben dabei erhalten.

So entsteht ein neues Release:

1. `APP_VERSION` und `APP_DATUM` in `core.js` erhöhen, Änderungen in `CHANGELOG.txt` eintragen.
2. `python3 release.py` – baut die öffentliche Version ohne Mitarbeiterdaten, schreibt `version.json` mit Prüfsumme.
3. Committen und nach `main` pushen. `Arbeitskleider-Tool.html` und `version.json` sind das, was die Tools abrufen.

## Datenschutz

Im Repository liegen nur Programm und Sortiment-Stammdaten. Mitarbeiterdaten sind nicht enthalten; sie bleiben in der lokalen Excel-Datei und im Browser-Speicher des jeweiligen Rechners.

## Quellcode

| Datei | Inhalt |
|---|---|
| `template.html` | Grundgerüst, Platzhalter werden beim Bauen ersetzt |
| `app.css` | Gestaltung |
| `core.js` | Datenmodell, Excel-Import/-Export, PDF, E-Mail-Entwurf, Mindestbestand-Logik |
| `ui.js` | Oberfläche und Bedienung |
| `update.js` | Update-Funktion (GitHub-Abruf, Prüfsumme, Wiederherstellung) |
| `build.py` | Baut die HTML-Datei (`--public` ohne Mitarbeiterdaten) |
| `release.py` | Release erstellen |
| `lib/` | ExcelJS, SheetJS, jsPDF, jsPDF-AutoTable |
| `icon/` | Desktop-Icon (PNG 256 px, Windows-ICO, SVG) |

## Desktop-Icon

Im Ordner `icon/` liegt das Icon im Zoo-Basel-Stil. Unter Windows empfiehlt sich `Arbeitskleider-Icon.ico`: Datei herunterladen, `Arbeitskleider-Tool.html` eine Verknüpfung anlegen und bei den Eigenschaften der Verknüpfung unter „Anderes Symbol …“ die ICO-Datei wählen.

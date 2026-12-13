# AI Hub – persönlicher KI-Arbeitsplatz

Eine responsive React-/TypeScript-App mit Projekten, Ordnern, Chats, Erinnerungen, Dateiablage und Dark-/Light-Mode.

## Starten

Voraussetzung: Node.js (LTS).

```bash
npm install
npm run dev
```

Vite zeigt anschließend die lokale Adresse an.

## Build

```bash
npm run build
npm run preview
```

## Enthaltene Funktionen

- Einzelchat-, KI-Team- und Smart-Mode-Oberfläche
- Projekte mit eigener Zuordnung
- Ordner und verschachtelte Unterordner
- Erinnerungen manuell speichern und einfache automatische Erkennung wichtiger Aussagen
- Chats durchsuchen, Projekten zuordnen und anheften
- Dateien und Bilder an Chats anhängen
- Dateiübersicht
- Dark-/Light-Mode
- JSON-Backup exportieren und importieren
- Lokale Speicherung im Browser
- Relative Vite-Basis für statisches Hosting

## Wichtige Grenzen dieser Version

Diese Version ist eine funktionsfähige lokale Arbeitsoberfläche. Chat-Antworten sind noch Platzhalter; sie rufen keine echten KI-Modelle auf. Die automatische Erinnerungserkennung nutzt derzeit einfache Textregeln. Für echte KI-gestützte Erkennung und Antworten ist ein Backend erforderlich.

API-Schlüssel dürfen niemals in React-Code, `localStorage`, GitHub oder andere Browser-Dateien geschrieben werden. Für echte OpenAI-, Anthropic-, Google- oder andere API-Aufrufe muss ein Server die Schlüssel aus sicheren Umgebungsvariablen lesen und Anfragen weiterleiten.

Die Daten werden im jeweiligen Browser gespeichert. Sie synchronisieren sich nicht automatisch zwischen Geräten. Für geräteübergreifende Synchronisierung ist eine Datenbank mit Authentifizierung nötig.

## GitHub Pages

In den Repository-Einstellungen unter **Settings → Pages** kann GitHub Actions als Quelle gewählt werden. Eine passende Workflow-Datei kann später ergänzt werden; für produktive API-Funktionen wird zusätzlich ein Backend benötigt.

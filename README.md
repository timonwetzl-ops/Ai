# AI Hub v2

React + Vite + TypeScript. GitHub Pages base path: `/Ai/`.

## Lokal starten
1. ZIP entpacken.
2. Node.js LTS installieren.
3. Im Projektordner Terminal öffnen und `npm install` ausführen.
4. `npm run dev` ausführen und die angezeigte Adresse öffnen.

## GitHub Pages
Die Action unter `.github/workflows/deploy.yml` baut bei Push auf `main`. In GitHub unter Settings → Pages als Quelle **GitHub Actions** wählen.

## Enthalten
- Einzelchat-, KI-Team- und Smart-Mode-Oberfläche (Antworten sind Demo)
- Modell-Auswahl: ChatGPT, Claude, Gemini, DeepSeek, Grok, Mistral
- Chatverlauf im Browser
- Erinnerungsordner, manuelle Erinnerungen und einfaches automatisches Merken bei „Merk dir …“
- Projekte, Dateiliste, Dark-/Light-Mode
- Einstellungsbereich zum Vorbereiten der API-Anbieter

## Noch nicht aktiv
Keine echten KI-API-Aufrufe, keine Cloud-Synchronisierung und kein Datei-Upload in eine Cloud. API-Schlüssel im Browser sind nicht sicher. Dafür braucht es einen Backend-Server mit Login und sicherer Speicherung.

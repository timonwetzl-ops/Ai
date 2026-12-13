# AI Hub – Starter

Eine responsive React-Web-App als Startpunkt für deinen persönlichen KI-Arbeitsplatz.

## Start unter Windows 11

1. Installiere Node.js (LTS) und Visual Studio Code.
2. Entpacke diesen Ordner.
3. Öffne den Ordner `ai-hub-starter` in Visual Studio Code.
4. Öffne **Terminal → Neues Terminal**.
5. Führe nacheinander aus:

```bash
npm install
npm run dev
```

6. Öffne die lokale Adresse, die Vite im Terminal anzeigt (normalerweise http://localhost:5173).

## Bereits enthalten

- Responsive Oberfläche für Laptop und Smartphone
- Dark-/Light-Mode
- Einzelchat, KI-Team- und Smart-Mode-Oberflächen
- Modellauswahl für OpenAI, Claude, Gemini, DeepSeek, Grok und Mistral
- Bild- und Dateianhänge mit Vorschau
- Spracheingabe über die Browser-Spracherkennung (z. B. Chrome)
- Chatverläufe lokal im Browser
- Bereich „Modelle verbinden“ als UI-Vorschau

## Wichtig: API-Verbindungen

Die aktuelle Version ist bewusst eine **UI-/Funktionsvorschau**. Die Chat-Antworten sind Demo-Antworten und rufen noch keine echten KI-APIs auf.

Als nächster Entwicklungsschritt kommt ein Backend (Node.js), das die API-Schlüssel sicher serverseitig verwaltet und echte Anbieteraufrufe durchführt. API-Schlüssel niemals in `src/`, im Browser oder in GitHub speichern.

Bilddateien werden aktuell nur als Vorschau in der Browser-Sitzung verarbeitet. Für echte Bildanalyse müssen sie später sicher an ein Modell weitergegeben werden, das Bild-Eingaben unterstützt.

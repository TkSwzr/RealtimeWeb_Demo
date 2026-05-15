# Realtime Demo

Diese Demo zeigt drei typische Wege, wie Browser und Server Live-Daten austauschen:

- Polling
- Server-Sent Events (SSE)
- WebSockets

Das Projekt ist bewusst klein gehalten, damit man die Unterschiede lokal schnell ausprobieren und erklaeren kann.

## Voraussetzungen

- Node.js 18 oder neuer
- npm

## Projekt lokal starten

1. Repository klonen
2. In den Projektordner wechseln
3. Abhaengigkeiten installieren
4. Server starten

```bash
git clone https://github.com/TkSwzr/RealtimeWeb_Demo.git
cd RealtimeWeb_Demo
npm install
npm start
```

Danach ist die Demo unter `http://localhost:3000` erreichbar.

## Verfuegbare Seiten

- Startseite: `http://localhost:3000/`
- Polling-Demo: `http://localhost:3000/polling.html`
- SSE-Demo: `http://localhost:3000/sse.html`
- WebSocket-Demo: `http://localhost:3000/websocket.html`

## Was die Demos zeigen

### Polling

Die Polling-Seite fragt den Server regelmaessig per HTTP nach neuen Statusdaten ab.

- Endpoint: `GET /api/status`
- Einsatzidee: einfache periodische Aktualisierungen

### Server-Sent Events

Die SSE-Seite haelt eine offene Verbindung zum Server und empfaengt neue Events automatisch.

- Endpoint: `GET /events`
- Einsatzidee: Server pusht fortlaufend Updates an den Browser

### WebSockets

Die WebSocket-Seite zeigt eine bidirektionale Verbindung zwischen Browser und Server mit einem kleinen Chat.

- Transport: WebSocket ueber denselben lokalen Server
- Einsatzidee: Live-Chat, Kollaboration, Spiele, gemeinsame Dashboards

## Technischer Aufbau

- `server.js`: Express-Server, SSE-Endpoint und WebSocket-Server
- `public/index.html`: Einstieg in die Demo
- `public/polling.html`: Visualisierung fuer Polling
- `public/sse.html`: Visualisierung fuer Server-Sent Events
- `public/websocket.html`: Visualisierung fuer WebSockets
- `public/style.css`: gemeinsames Styling

## Hinweise

- Es gibt keinen Build-Schritt. `npm start` reicht aus.
- Der Port kann ueber die Umgebungsvariable `PORT` geaendert werden.

Beispiel:

```bash
PORT=4000 npm start
```

Unter Windows PowerShell:

```powershell
$env:PORT=4000
npm start
```

## Ziel der Demo

Das Repository eignet sich gut fuer:

- Unterricht, Workshops oder Praesentationen
- den schnellen Vergleich von Realtime-Techniken
- lokales Ausprobieren ohne externe Services

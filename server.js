const express = require("express");
const http = require("http");
const path = require("path");
const { WebSocketServer, WebSocket } = require("ws");

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

const PORT = process.env.PORT || 3000;
const sseClients = new Set();

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomFloat(min, max) {
  return Number((Math.random() * (max - min) + min).toFixed(1));
}

function nowLabel() {
  return new Date().toLocaleTimeString("de-DE");
}

function createPollingStatus() {
  return {
    activeUsers: randomInt(180, 260),
    cpuUsage: randomFloat(18, 72),
    orders: randomInt(12, 42),
    timestamp: nowLabel()
  };
}

function createDashboardEvent() {
  const updates = [
    "Neue Dashboard-Werte vom Server",
    "Monitoring-Event wurde verteilt",
    "Live-Update fuer die Uebersicht angekommen",
    "Server schickt einen neuen Datenpunkt"
  ];

  return {
    activeUsers: randomInt(210, 340),
    cpuUsage: randomFloat(28, 82),
    orders: randomInt(20, 58),
    message: updates[randomInt(0, updates.length - 1)],
    timestamp: nowLabel()
  };
}

let pollingStatus = createPollingStatus();

setInterval(() => {
  pollingStatus = createPollingStatus();
  console.log(`[Polling] Status intern aktualisiert um ${pollingStatus.timestamp}`);
}, 6000);

app.use(express.static(path.join(__dirname, "public")));

app.get("/api/status", (req, res) => {
  console.log(`[HTTP] /api/status angefragt um ${nowLabel()}`);
  res.json(pollingStatus);
});

app.get("/events", (req, res) => {
  res.writeHead(200, {
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache",
    Connection: "keep-alive"
  });

  res.write("retry: 2000\n");

  const client = { id: Date.now(), res };
  sseClients.add(client);

  console.log(`[SSE] Client verbunden. Aktiv: ${sseClients.size}`);

  const sendEvent = () => {
    const payload = createDashboardEvent();
    res.write(`data: ${JSON.stringify(payload)}\n\n`);
  };

  sendEvent();
  const intervalId = setInterval(sendEvent, 1000);

  req.on("close", () => {
    clearInterval(intervalId);
    sseClients.delete(client);
    console.log(`[SSE] Client getrennt. Aktiv: ${sseClients.size}`);
  });
});

function broadcast(payload) {
  const message = JSON.stringify(payload);

  // Eine eingehende WebSocket-Nachricht wird an alle offenen Clients verteilt.
  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(message);
    }
  });
}

function broadcastClientCount() {
  broadcast({
    type: "client-count",
    count: wss.clients.size
  });
}

wss.on("connection", (socket, req) => {
  console.log(`[WS] Verbindung von ${req.socket.remoteAddress}. Aktiv: ${wss.clients.size}`);

  socket.send(
    JSON.stringify({
      type: "system",
      text: "Mit dem WebSocket-Chat verbunden.",
      timestamp: nowLabel()
    })
  );

  broadcastClientCount();

  socket.on("message", (rawMessage) => {
    try {
      const data = JSON.parse(rawMessage.toString());

      if (data.type !== "chat") {
        return;
      }

      const user = String(data.user || "Gast").trim().slice(0, 24) || "Gast";
      const text = String(data.text || "").trim().slice(0, 240);

      if (!text) {
        return;
      }

      console.log(`[WS] Chatnachricht von ${user}: ${text}`);

      broadcast({
        type: "chat",
        user,
        text,
        timestamp: nowLabel()
      });
    } catch (error) {
      console.error("[WS] Unerwartete Nachricht erhalten:", error.message);
    }
  });

  socket.on("close", () => {
    console.log(`[WS] Verbindung geschlossen. Aktiv: ${wss.clients.size}`);
    broadcastClientCount();
  });

  socket.on("error", (error) => {
    console.error("[WS] Fehler:", error.message);
  });
});

server.listen(PORT, () => {
  console.log("");
  console.log("Realtime-Demo gestartet");
  console.log("========================");
  console.log(`Startseite:   http://localhost:${PORT}`);
  console.log(`Polling:      http://localhost:${PORT}/polling.html`);
  console.log(`SSE:          http://localhost:${PORT}/sse.html`);
  console.log(`WebSocket:    http://localhost:${PORT}/websocket.html`);
  console.log("");
});

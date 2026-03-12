import { WebSocketServer, WebSocket } from "ws";
import http from "http";
import jwt from "jsonwebtoken";
import { db, healthMetricsTable } from "@workspace/db";
import { simulateSensorData, checkAndCreateAlerts } from "../simulator/sensor_simulator";

const JWT_SECRET = process.env.JWT_SECRET || "health-monitor-secret-key-2024";

interface AuthenticatedClient {
  ws: WebSocket;
  userId: number;
  interval?: ReturnType<typeof setInterval>;
}

const clients = new Map<WebSocket, AuthenticatedClient>();

export function createWebSocketServer(server: http.Server): WebSocketServer {
  const wss = new WebSocketServer({ server, path: "/api/ws/sensor-data" });

  wss.on("connection", (ws, req) => {
    console.log("[WS] New connection attempt");

    const url = new URL(req.url || "/", `http://${req.headers.host}`);
    const token = url.searchParams.get("token");

    let userId: number | null = null;

    if (token) {
      try {
        const payload = jwt.verify(token, JWT_SECRET) as { id: number };
        userId = payload.id;
        console.log(`[WS] Authenticated user ${userId}`);
      } catch {
        console.log("[WS] Invalid token, running as demo user");
        userId = -1;
      }
    } else {
      userId = -1;
    }

    const client: AuthenticatedClient = { ws, userId: userId || -1 };
    clients.set(ws, client);

    ws.send(JSON.stringify({ type: "connected", message: "Connected to Health Monitor. Starting data stream..." }));

    const sendData = async () => {
      if (ws.readyState !== WebSocket.OPEN) return;

      const sensorData = simulateSensorData();
      const payload = {
        type: "sensor_data",
        data: {
          ...sensorData,
          timestamp: new Date().toISOString(),
        },
      };

      ws.send(JSON.stringify(payload));

      if (client.userId > 0) {
        try {
          await db.insert(healthMetricsTable).values({
            userId: client.userId,
            heartRate: sensorData.heartRate,
            bodyTemperature: sensorData.bodyTemperature,
            accelerometerX: sensorData.accelerometerX,
            accelerometerY: sensorData.accelerometerY,
            accelerometerZ: sensorData.accelerometerZ,
            stepCount: sensorData.stepCount,
            activity: sensorData.activity,
            sleepStatus: sensorData.sleepStatus,
            healthScore: sensorData.healthScore,
          });

          await checkAndCreateAlerts(client.userId, sensorData);
        } catch (err) {
          console.error("[WS] Error saving metrics:", err);
        }
      }
    };

    client.interval = setInterval(sendData, 2000);
    sendData();

    ws.on("message", (message) => {
      try {
        const msg = JSON.parse(message.toString());
        if (msg.type === "ping") {
          ws.send(JSON.stringify({ type: "pong" }));
        }
      } catch {
        // ignore malformed messages
      }
    });

    ws.on("close", () => {
      console.log(`[WS] Client disconnected (user ${client.userId})`);
      if (client.interval) clearInterval(client.interval);
      clients.delete(ws);
    });

    ws.on("error", (err) => {
      console.error("[WS] Error:", err);
      if (client.interval) clearInterval(client.interval);
      clients.delete(ws);
    });
  });

  console.log("[WS] WebSocket server initialized at /api/ws/sensor-data");
  return wss;
}

export function broadcastAlert(userId: number, alertData: object): void {
  for (const [, client] of clients) {
    if (client.userId === userId && client.ws.readyState === WebSocket.OPEN) {
      client.ws.send(JSON.stringify({ type: "alert", data: alertData }));
    }
  }
}

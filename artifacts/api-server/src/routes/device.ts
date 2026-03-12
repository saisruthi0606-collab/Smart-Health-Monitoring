import { Router, type IRouter, type Request, type Response } from "express";
import { verifyToken } from "./auth";
import { ConnectDeviceBody } from "@workspace/api-zod";

const router: IRouter = Router();

interface DeviceSession {
  connected: boolean;
  deviceName?: string;
  demoMode?: boolean;
  connectedAt?: string;
}

const deviceSessions = new Map<number, DeviceSession>();

export function getDeviceSession(userId: number): DeviceSession {
  return deviceSessions.get(userId) || { connected: false };
}

router.post("/connect", (req: Request, res: Response) => {
  const payload = verifyToken(req);
  if (!payload) return res.status(401).json({ error: "Unauthorized" });
  try {
    const body = ConnectDeviceBody.parse(req.body);
    const session: DeviceSession = {
      connected: true,
      deviceName: body.deviceName,
      demoMode: body.demoMode ?? false,
      connectedAt: new Date().toISOString(),
    };
    deviceSessions.set(payload.id, session);
    return res.json(session);
  } catch (err) {
    return res.status(400).json({ error: String(err) });
  }
});

router.post("/disconnect", (req: Request, res: Response) => {
  const payload = verifyToken(req);
  if (!payload) return res.status(401).json({ error: "Unauthorized" });
  deviceSessions.set(payload.id, { connected: false });
  return res.json({ success: true, message: "Device disconnected" });
});

router.get("/status", (req: Request, res: Response) => {
  const payload = verifyToken(req);
  if (!payload) return res.status(401).json({ error: "Unauthorized" });
  return res.json(getDeviceSession(payload.id));
});

export default router;

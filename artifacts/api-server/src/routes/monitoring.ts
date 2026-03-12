import { Router, type IRouter, type Request, type Response } from "express";
import { verifyToken } from "./auth";
import { db, healthMetricsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { ensemblePredict, calculateHealthScore } from "../ai/activity_classifier";
import { simulateSensorData } from "../simulator/sensor_simulator";

const router: IRouter = Router();

router.get("/health-status", async (req: Request, res: Response) => {
  const payload = verifyToken(req);
  if (!payload) return res.status(401).json({ error: "Unauthorized" });

  const [latest] = await db
    .select()
    .from(healthMetricsTable)
    .where(eq(healthMetricsTable.userId, payload.id))
    .orderBy(desc(healthMetricsTable.timestamp))
    .limit(1);

  if (!latest) {
    const simulated = simulateSensorData();
    return res.json({
      ...simulated,
      timestamp: new Date().toISOString(),
    });
  }

  return res.json({
    ...latest,
    timestamp: latest.timestamp.toISOString(),
  });
});

router.get("/activity", async (req: Request, res: Response) => {
  const payload = verifyToken(req);
  if (!payload) return res.status(401).json({ error: "Unauthorized" });

  const [latest] = await db
    .select()
    .from(healthMetricsTable)
    .where(eq(healthMetricsTable.userId, payload.id))
    .orderBy(desc(healthMetricsTable.timestamp))
    .limit(1);

  let sensorData;
  if (latest) {
    sensorData = {
      heartRate: latest.heartRate,
      accelerometerX: latest.accelerometerX,
      accelerometerY: latest.accelerometerY,
      accelerometerZ: latest.accelerometerZ,
    };
  } else {
    sensorData = simulateSensorData();
  }

  const prediction = ensemblePredict(sensorData);
  return res.json(prediction);
});

router.get("/history", async (req: Request, res: Response) => {
  const payload = verifyToken(req);
  if (!payload) return res.status(401).json({ error: "Unauthorized" });

  const limit = Math.min(Number(req.query.limit) || 50, 200);

  const metrics = await db
    .select()
    .from(healthMetricsTable)
    .where(eq(healthMetricsTable.userId, payload.id))
    .orderBy(desc(healthMetricsTable.timestamp))
    .limit(limit);

  return res.json(metrics.map(m => ({ ...m, timestamp: m.timestamp.toISOString() })));
});

export { ensemblePredict, calculateHealthScore };
export default router;

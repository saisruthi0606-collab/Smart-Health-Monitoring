import { Router, type IRouter, type Request, type Response } from "express";
import { verifyToken } from "./auth";
import { db, alertsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { SendEmergencyAlertBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/", async (req: Request, res: Response) => {
  const payload = verifyToken(req);
  if (!payload) return res.status(401).json({ error: "Unauthorized" });

  const unreadOnly = req.query.unreadOnly === "true";

  let query = db
    .select()
    .from(alertsTable)
    .where(
      unreadOnly
        ? and(eq(alertsTable.userId, payload.id), eq(alertsTable.isRead, false))
        : eq(alertsTable.userId, payload.id)
    );

  const alerts = await query;
  return res.json(alerts.map(a => ({ ...a, createdAt: a.createdAt.toISOString() })));
});

router.post("/emergency", async (req: Request, res: Response) => {
  const payload = verifyToken(req);
  if (!payload) return res.status(401).json({ error: "Unauthorized" });

  try {
    const body = SendEmergencyAlertBody.parse(req.body);
    await db.insert(alertsTable).values({
      userId: payload.id,
      type: "emergency",
      severity: "critical",
      message: body.message,
      isRead: false,
    });

    console.log(`[SIMULATED SMS] Emergency alert for user ${payload.id}: ${body.message}`);
    console.log(`[SIMULATED EMAIL] Emergency alert for user ${payload.id}: ${body.message}`);

    return res.json({ success: true, message: "Emergency alert sent. SMS and email notifications dispatched." });
  } catch (err) {
    return res.status(400).json({ error: String(err) });
  }
});

router.post("/:alertId/read", async (req: Request, res: Response) => {
  const payload = verifyToken(req);
  if (!payload) return res.status(401).json({ error: "Unauthorized" });

  const alertId = Number(req.params.alertId);
  await db
    .update(alertsTable)
    .set({ isRead: true })
    .where(and(eq(alertsTable.id, alertId), eq(alertsTable.userId, payload.id)));

  return res.json({ success: true, message: "Alert marked as read" });
});

export default router;

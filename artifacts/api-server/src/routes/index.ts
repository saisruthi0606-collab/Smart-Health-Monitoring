import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import deviceRouter from "./device";
import monitoringRouter from "./monitoring";
import alertsRouter from "./alerts";

const router: IRouter = Router();

router.use("/", healthRouter);
router.use("/auth", authRouter);
router.use("/device", deviceRouter);
router.use("/monitoring", monitoringRouter);
router.use("/alerts", alertsRouter);

export default router;

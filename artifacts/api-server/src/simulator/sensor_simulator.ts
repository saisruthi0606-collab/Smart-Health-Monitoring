import { ensemblePredict, calculateHealthScore, type Activity } from "../ai/activity_classifier";
import { db, healthMetricsTable, alertsTable } from "@workspace/db";

interface SensorData {
  heartRate: number;
  bodyTemperature: number;
  accelerometerX: number;
  accelerometerY: number;
  accelerometerZ: number;
  stepCount: number;
  activity: Activity;
  sleepStatus: string;
  healthScore: number;
}

let globalStepCount = 0;
let currentScenario: "normal" | "running" | "sleeping" | "sitting" | "fall" = "normal";
let scenarioCounter = 0;

function randomBetween(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

export function simulateSensorData(): SensorData {
  scenarioCounter++;
  if (scenarioCounter % 30 === 0) {
    const scenarios: typeof currentScenario[] = ["normal", "running", "sleeping", "sitting", "fall"];
    currentScenario = scenarios[Math.floor(Math.random() * scenarios.length)];
  }

  let heartRate: number;
  let bodyTemperature: number;
  let accX: number, accY: number, accZ: number;

  switch (currentScenario) {
    case "running":
      heartRate = randomBetween(140, 175);
      bodyTemperature = randomBetween(37.2, 38.5);
      accX = randomBetween(-3, 3);
      accY = randomBetween(8, 12);
      accZ = randomBetween(8, 15);
      globalStepCount += Math.floor(randomBetween(3, 6));
      break;
    case "sleeping":
      heartRate = randomBetween(45, 65);
      bodyTemperature = randomBetween(36.0, 36.8);
      accX = randomBetween(-0.5, 0.5);
      accY = randomBetween(-0.5, 0.5);
      accZ = randomBetween(9.5, 10.5);
      break;
    case "sitting":
      heartRate = randomBetween(60, 80);
      bodyTemperature = randomBetween(36.4, 37.0);
      accX = randomBetween(-0.3, 0.3);
      accY = randomBetween(-0.3, 0.3);
      accZ = randomBetween(9.6, 10.4);
      break;
    case "fall":
      heartRate = randomBetween(85, 110);
      bodyTemperature = randomBetween(36.5, 37.2);
      accX = randomBetween(-15, 15);
      accY = randomBetween(-15, 15);
      accZ = randomBetween(-5, 25);
      break;
    default:
      heartRate = randomBetween(68, 95);
      bodyTemperature = randomBetween(36.3, 37.1);
      accX = randomBetween(-1, 2);
      accY = randomBetween(5, 9);
      accZ = randomBetween(7, 11);
      globalStepCount += Math.floor(randomBetween(1, 3));
  }

  const prediction = ensemblePredict({ heartRate, accelerometerX: accX, accelerometerY: accY, accelerometerZ: accZ });
  const sleepStatus = prediction.activity === "sleeping" ? "sleeping" : "awake";
  const healthScore = calculateHealthScore(heartRate, bodyTemperature, prediction.activity);

  return {
    heartRate: Math.round(heartRate),
    bodyTemperature: Math.round(bodyTemperature * 10) / 10,
    accelerometerX: Math.round(accX * 100) / 100,
    accelerometerY: Math.round(accY * 100) / 100,
    accelerometerZ: Math.round(accZ * 100) / 100,
    stepCount: globalStepCount,
    activity: prediction.activity,
    sleepStatus,
    healthScore,
  };
}

export async function checkAndCreateAlerts(userId: number, data: SensorData): Promise<void> {
  const alertsToCreate: Array<{ type: string; severity: string; message: string }> = [];

  if (data.heartRate > 150) {
    alertsToCreate.push({
      type: "high_heart_rate",
      severity: "high",
      message: `High heart rate detected: ${data.heartRate} BPM. Please rest and monitor.`,
    });
  } else if (data.heartRate < 45) {
    alertsToCreate.push({
      type: "low_heart_rate",
      severity: "high",
      message: `Abnormally low heart rate detected: ${data.heartRate} BPM. Please seek medical attention.`,
    });
  }

  if (data.activity === "fall_detected") {
    alertsToCreate.push({
      type: "fall_detected",
      severity: "critical",
      message: "Fall detected! Are you okay? Emergency contacts have been notified.",
    });
  }

  if (data.bodyTemperature > 38.5) {
    alertsToCreate.push({
      type: "temperature_anomaly",
      severity: "medium",
      message: `High body temperature: ${data.bodyTemperature}°C. You may have a fever.`,
    });
  }

  for (const alert of alertsToCreate) {
    try {
      await db.insert(alertsTable).values({
        userId,
        type: alert.type,
        severity: alert.severity,
        message: alert.message,
        isRead: false,
      });
      console.log(`[ALERT] User ${userId}: ${alert.message}`);
    } catch (err) {
      console.error("Failed to create alert:", err);
    }
  }
}

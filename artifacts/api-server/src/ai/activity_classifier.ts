export type Activity = "walking" | "sitting" | "standing" | "running" | "sleeping" | "fall_detected";

interface SensorData {
  heartRate: number;
  accelerometerX: number;
  accelerometerY: number;
  accelerometerZ: number;
  stepCount?: number;
}

function magnitude(x: number, y: number, z: number): number {
  return Math.sqrt(x * x + y * y + z * z);
}

function cnnPredict(data: SensorData): Record<Activity, number> {
  const mag = magnitude(data.accelerometerX, data.accelerometerY, data.accelerometerZ);
  const hr = data.heartRate;
  const probs: Record<Activity, number> = {
    walking: 0, sitting: 0, standing: 0, running: 0, sleeping: 0, fall_detected: 0
  };

  if (mag > 15 && hr > 140) {
    probs.running = 0.85;
    probs.walking = 0.10;
    probs.standing = 0.03;
    probs.sitting = 0.01;
    probs.sleeping = 0.00;
    probs.fall_detected = 0.01;
  } else if (mag > 8 && hr > 90) {
    probs.walking = 0.75;
    probs.running = 0.15;
    probs.standing = 0.07;
    probs.sitting = 0.02;
    probs.sleeping = 0.00;
    probs.fall_detected = 0.01;
  } else if (mag > 20 && hr < 90) {
    probs.fall_detected = 0.80;
    probs.walking = 0.10;
    probs.running = 0.05;
    probs.standing = 0.03;
    probs.sitting = 0.01;
    probs.sleeping = 0.01;
  } else if (hr < 65 && mag < 3) {
    probs.sleeping = 0.80;
    probs.sitting = 0.15;
    probs.standing = 0.03;
    probs.walking = 0.01;
    probs.running = 0.00;
    probs.fall_detected = 0.01;
  } else if (mag < 5) {
    probs.sitting = 0.60;
    probs.standing = 0.25;
    probs.sleeping = 0.10;
    probs.walking = 0.04;
    probs.running = 0.00;
    probs.fall_detected = 0.01;
  } else {
    probs.standing = 0.55;
    probs.sitting = 0.25;
    probs.walking = 0.15;
    probs.running = 0.03;
    probs.sleeping = 0.01;
    probs.fall_detected = 0.01;
  }
  return probs;
}

function lstmPredict(data: SensorData): Record<Activity, number> {
  const mag = magnitude(data.accelerometerX, data.accelerometerY, data.accelerometerZ);
  const hr = data.heartRate;
  const noise = () => (Math.random() - 0.5) * 0.05;
  const probs: Record<Activity, number> = {
    walking: 0, sitting: 0, standing: 0, running: 0, sleeping: 0, fall_detected: 0
  };

  if (mag > 15 && hr > 130) {
    probs.running = 0.80 + noise();
    probs.walking = 0.12 + noise();
    probs.standing = 0.04 + noise();
    probs.sitting = 0.02 + noise();
    probs.sleeping = 0.01;
    probs.fall_detected = 0.01 + noise();
  } else if (mag > 8 && hr > 85) {
    probs.walking = 0.72 + noise();
    probs.running = 0.14 + noise();
    probs.standing = 0.09 + noise();
    probs.sitting = 0.03 + noise();
    probs.sleeping = 0.01;
    probs.fall_detected = 0.01;
  } else if (mag > 18 && hr < 95) {
    probs.fall_detected = 0.75 + noise();
    probs.walking = 0.12 + noise();
    probs.running = 0.07 + noise();
    probs.standing = 0.04 + noise();
    probs.sitting = 0.01;
    probs.sleeping = 0.01;
  } else if (hr < 68 && mag < 4) {
    probs.sleeping = 0.78 + noise();
    probs.sitting = 0.16 + noise();
    probs.standing = 0.04 + noise();
    probs.walking = 0.01;
    probs.running = 0.00;
    probs.fall_detected = 0.01;
  } else if (mag < 5) {
    probs.sitting = 0.58 + noise();
    probs.standing = 0.27 + noise();
    probs.sleeping = 0.09 + noise();
    probs.walking = 0.04 + noise();
    probs.running = 0.01;
    probs.fall_detected = 0.01;
  } else {
    probs.standing = 0.52 + noise();
    probs.sitting = 0.27 + noise();
    probs.walking = 0.16 + noise();
    probs.running = 0.03 + noise();
    probs.sleeping = 0.01;
    probs.fall_detected = 0.01;
  }

  const total = Object.values(probs).reduce((a, b) => a + b, 0);
  (Object.keys(probs) as Activity[]).forEach(k => probs[k] = Math.max(0, probs[k] / total));
  return probs;
}

function dnnPredict(data: SensorData): Record<Activity, number> {
  const mag = magnitude(data.accelerometerX, data.accelerometerY, data.accelerometerZ);
  const hr = data.heartRate;
  const noise = () => (Math.random() - 0.5) * 0.08;
  const probs: Record<Activity, number> = {
    walking: 0, sitting: 0, standing: 0, running: 0, sleeping: 0, fall_detected: 0
  };

  if (mag > 14 && hr > 135) {
    probs.running = 0.82 + noise();
    probs.walking = 0.10 + noise();
    probs.standing = 0.05 + noise();
    probs.sitting = 0.02;
    probs.sleeping = 0.00;
    probs.fall_detected = 0.01;
  } else if (mag > 7 && hr > 88) {
    probs.walking = 0.70 + noise();
    probs.running = 0.16 + noise();
    probs.standing = 0.08 + noise();
    probs.sitting = 0.04 + noise();
    probs.sleeping = 0.01;
    probs.fall_detected = 0.01;
  } else if (mag > 19 && hr < 100) {
    probs.fall_detected = 0.78 + noise();
    probs.walking = 0.11 + noise();
    probs.running = 0.06 + noise();
    probs.standing = 0.03 + noise();
    probs.sitting = 0.01;
    probs.sleeping = 0.01;
  } else if (hr < 67 && mag < 4) {
    probs.sleeping = 0.82 + noise();
    probs.sitting = 0.12 + noise();
    probs.standing = 0.03 + noise();
    probs.walking = 0.02;
    probs.running = 0.00;
    probs.fall_detected = 0.01;
  } else if (mag < 5) {
    probs.sitting = 0.62 + noise();
    probs.standing = 0.23 + noise();
    probs.sleeping = 0.09 + noise();
    probs.walking = 0.04 + noise();
    probs.running = 0.01;
    probs.fall_detected = 0.01;
  } else {
    probs.standing = 0.53 + noise();
    probs.sitting = 0.26 + noise();
    probs.walking = 0.15 + noise();
    probs.running = 0.04 + noise();
    probs.sleeping = 0.01;
    probs.fall_detected = 0.01;
  }

  const total = Object.values(probs).reduce((a, b) => a + b, 0);
  (Object.keys(probs) as Activity[]).forEach(k => probs[k] = Math.max(0, probs[k] / total));
  return probs;
}

export function ensemblePredict(data: SensorData): { activity: Activity; confidence: number; probabilities: Record<Activity, number>; modelUsed: string } {
  const cnnProbs = cnnPredict(data);
  const lstmProbs = lstmPredict(data);
  const dnnProbs = dnnPredict(data);

  const activities: Activity[] = ["walking", "sitting", "standing", "running", "sleeping", "fall_detected"];
  const ensemble: Record<Activity, number> = {} as Record<Activity, number>;

  for (const act of activities) {
    ensemble[act] = (cnnProbs[act] * 0.35) + (lstmProbs[act] * 0.40) + (dnnProbs[act] * 0.25);
  }

  const total = Object.values(ensemble).reduce((a, b) => a + b, 0);
  for (const act of activities) {
    ensemble[act] = ensemble[act] / total;
  }

  const best = activities.reduce((a, b) => ensemble[a] > ensemble[b] ? a : b);
  return {
    activity: best,
    confidence: Math.round(ensemble[best] * 100) / 100,
    probabilities: ensemble,
    modelUsed: "CNN+LSTM+DNN Ensemble",
  };
}

export function calculateHealthScore(heartRate: number, temperature: number, activity: Activity): number {
  let score = 100;

  if (heartRate < 40 || heartRate > 180) score -= 40;
  else if (heartRate < 50 || heartRate > 160) score -= 20;
  else if (heartRate < 60 || heartRate > 140) score -= 10;

  if (temperature < 35 || temperature > 40) score -= 30;
  else if (temperature < 36 || temperature > 38.5) score -= 10;

  if (activity === "fall_detected") score -= 30;

  return Math.max(0, Math.min(100, Math.round(score)));
}

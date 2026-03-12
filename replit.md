# AI Smart Health Monitoring System

## Overview

Full-stack AI Smart Health Monitoring System (IoMT) with real-time sensor simulation, AI activity recognition, and a modern dark dashboard interface.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React + Vite + TailwindCSS + Recharts + Framer Motion + Zustand
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Auth**: JWT (bcryptjs + jsonwebtoken)
- **Real-time**: WebSocket (ws library)
- **AI**: Ensemble CNN+LSTM+DNN activity classifier (TypeScript simulation)
- **Validation**: Zod, drizzle-zod
- **API codegen**: Orval (from OpenAPI spec)

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── api-server/          # Express API + WebSocket server
│   │   ├── src/
│   │   │   ├── routes/      # auth, device, monitoring, alerts
│   │   │   ├── ai/          # activity_classifier.ts (CNN+LSTM+DNN ensemble)
│   │   │   ├── simulator/   # sensor_simulator.ts
│   │   │   └── websocket/   # ws_server.ts
│   └── health-monitor/      # React frontend (served at /)
│       └── src/
│           ├── pages/       # login, register, dashboard, alerts, profile
│           ├── components/  # custom-ui, layout
│           └── hooks/       # use-websocket, use-auth-api
├── lib/
│   ├── api-spec/            # OpenAPI spec + Orval codegen config
│   ├── api-client-react/    # Generated React Query hooks
│   ├── api-zod/             # Generated Zod schemas
│   └── db/                  # Drizzle ORM schema + DB connection
│       └── src/schema/
│           ├── users.ts
│           ├── health_metrics.ts
│           └── alerts.ts
```

## Features

1. **Authentication**: JWT-based login/register
2. **Real-time Dashboard**: WebSocket data stream every 2 seconds
3. **AI Activity Detection**: Ensemble of CNN + LSTM + DNN models classifying:
   - walking, sitting, standing, running, sleeping, fall detection
4. **Health Metrics**: Heart rate, body temperature, accelerometer, step count, health score
5. **Alerts System**: Auto-alerts for abnormal HR, falls, temperature anomalies
6. **Demo Mode**: Simulated wearable sensor data without physical device

## WebSocket

- Endpoint: `/ws/sensor-data?token=<jwt>`
- Streams sensor data every 2 seconds
- Saves to DB for authenticated users
- Auto-creates health alerts on anomalies

## API Endpoints

- `POST /api/auth/register` / `POST /api/auth/login` / `GET /api/auth/me`
- `POST /api/device/connect` / `GET /api/device/status`
- `GET /api/monitoring/health-status` / `GET /api/monitoring/activity` / `GET /api/monitoring/history`
- `GET /api/alerts` / `POST /api/alerts/emergency` / `POST /api/alerts/:id/read`

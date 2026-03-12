import { pgTable, serial, integer, real, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const healthMetricsTable = pgTable("health_metrics", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => usersTable.id).notNull(),
  heartRate: real("heart_rate").notNull(),
  bodyTemperature: real("body_temperature").notNull(),
  accelerometerX: real("accelerometer_x").notNull(),
  accelerometerY: real("accelerometer_y").notNull(),
  accelerometerZ: real("accelerometer_z").notNull(),
  stepCount: integer("step_count").notNull(),
  activity: text("activity").notNull(),
  sleepStatus: text("sleep_status").notNull(),
  healthScore: real("health_score").notNull(),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
});

export const insertHealthMetricSchema = createInsertSchema(healthMetricsTable).omit({ id: true, timestamp: true });
export type InsertHealthMetric = z.infer<typeof insertHealthMetricSchema>;
export type HealthMetric = typeof healthMetricsTable.$inferSelect;

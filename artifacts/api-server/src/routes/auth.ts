import { Router, type IRouter, type Request, type Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { RegisterBody, LoginBody } from "@workspace/api-zod";

const router: IRouter = Router();
const JWT_SECRET = process.env.JWT_SECRET || "health-monitor-secret-key-2024";

export function verifyToken(req: Request): { id: number; email: string } | null {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith("Bearer ")) return null;
  try {
    const token = auth.slice(7);
    return jwt.verify(token, JWT_SECRET) as { id: number; email: string };
  } catch {
    return null;
  }
}

router.post("/register", async (req: Request, res: Response) => {
  try {
    const body = RegisterBody.parse(req.body);
    const existing = await db.select().from(usersTable).where(eq(usersTable.email, body.email));
    if (existing.length > 0) {
      return res.status(400).json({ error: "Email already registered" });
    }
    const passwordHash = await bcrypt.hash(body.password, 10);
    const [user] = await db.insert(usersTable).values({
      username: body.username,
      email: body.email,
      passwordHash,
      fullName: body.fullName,
    }).returning();
    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: "7d" });
    return res.status(201).json({
      user: { id: user.id, username: user.username, email: user.email, fullName: user.fullName, createdAt: user.createdAt.toISOString() },
      token,
    });
  } catch (err) {
    return res.status(400).json({ error: String(err) });
  }
});

router.post("/login", async (req: Request, res: Response) => {
  try {
    const body = LoginBody.parse(req.body);
    const [user] = await db.select().from(usersTable).where(eq(usersTable.email, body.email));
    if (!user) return res.status(401).json({ error: "Invalid credentials" });
    const valid = await bcrypt.compare(body.password, user.passwordHash);
    if (!valid) return res.status(401).json({ error: "Invalid credentials" });
    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: "7d" });
    return res.json({
      user: { id: user.id, username: user.username, email: user.email, fullName: user.fullName, createdAt: user.createdAt.toISOString() },
      token,
    });
  } catch (err) {
    return res.status(400).json({ error: String(err) });
  }
});

router.post("/logout", (_req: Request, res: Response) => {
  res.json({ success: true, message: "Logged out" });
});

router.get("/me", async (req: Request, res: Response) => {
  const payload = verifyToken(req);
  if (!payload) return res.status(401).json({ error: "Unauthorized" });
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, payload.id));
  if (!user) return res.status(401).json({ error: "User not found" });
  return res.json({ id: user.id, username: user.username, email: user.email, fullName: user.fullName, createdAt: user.createdAt.toISOString() });
});

export default router;

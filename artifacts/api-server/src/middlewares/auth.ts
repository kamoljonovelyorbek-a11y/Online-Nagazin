import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { db } from "@workspace/db";
import { usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const JWT_SECRET = process.env.JWT_SECRET || "shop_secret_key_2024";

export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith("Bearer ")) {
      res.status(401).json({ error: "UNAUTHORIZED", message: "No token provided" });
      return;
    }

    const token = authHeader.slice(7);
    const payload = jwt.verify(token, JWT_SECRET) as { userId: number; role: string };
    (req as any).userId = payload.userId;
    (req as any).role = payload.role;

    await db.update(usersTable).set({ lastActivityAt: new Date() }).where(eq(usersTable.id, payload.userId));

    next();
  } catch (err) {
    res.status(401).json({ error: "UNAUTHORIZED", message: "Invalid token" });
  }
}

export async function requireAdmin(req: Request, res: Response, next: NextFunction) {
  await requireAuth(req, res, async () => {
    if ((req as any).role !== "admin") {
      res.status(403).json({ error: "FORBIDDEN", message: "Admin required" });
      return;
    }
    next();
  });
}

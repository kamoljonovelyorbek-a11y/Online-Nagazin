import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth } from "../middlewares/auth.js";

const router: IRouter = Router();

router.post("/activity", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).userId;
    await db.update(usersTable).set({ lastActivityAt: new Date() }).where(eq(usersTable.id, userId));
    res.json({ success: true, message: "Activity tracked" });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "SERVER_ERROR" });
  }
});

export default router;

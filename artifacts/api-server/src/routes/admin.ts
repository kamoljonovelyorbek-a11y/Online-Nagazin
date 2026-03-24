import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { usersTable, ordersTable, productsTable } from "@workspace/db";
import { eq, desc, ilike, sql, and, gte } from "drizzle-orm";
import { requireAdmin } from "../middlewares/auth.js";

const router: IRouter = Router();

router.get("/users", requireAdmin, async (req, res) => {
  try {
    const { page = "1", search } = req.query;
    const limit = 20;
    const offset = (Number(page) - 1) * limit;

    let users;
    let totalRow;

    if (search) {
      const condition = ilike(usersTable.name, `%${search}%`);
      users = await db.select().from(usersTable).where(condition).orderBy(desc(usersTable.createdAt)).limit(limit).offset(offset);
      [totalRow] = await db.select({ count: sql<number>`count(*)` }).from(usersTable).where(condition);
    } else {
      users = await db.select().from(usersTable).orderBy(desc(usersTable.createdAt)).limit(limit).offset(offset);
      [totalRow] = await db.select({ count: sql<number>`count(*)` }).from(usersTable);
    }

    res.json({
      users: users.map(u => ({
        id: u.id,
        name: u.name,
        phone: u.phone,
        email: u.email,
        role: u.role,
        createdAt: u.createdAt,
        lastLoginAt: u.lastLoginAt,
      })),
      total: Number(totalRow?.count || 0),
      page: Number(page),
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "SERVER_ERROR" });
  }
});

router.get("/stats", requireAdmin, async (req, res) => {
  try {
    const [totalUsers] = await db.select({ count: sql<number>`count(*)` }).from(usersTable);
    const [totalOrders] = await db.select({ count: sql<number>`count(*)` }).from(ordersTable);
    const [totalRevenue] = await db.select({ sum: sql<number>`coalesce(sum(total_amount), 0)` }).from(ordersTable);
    const [totalProducts] = await db.select({ count: sql<number>`count(*)` }).from(productsTable);
    const [pendingOrders] = await db.select({ count: sql<number>`count(*)` }).from(ordersTable).where(eq(ordersTable.status, "pending"));

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const [todayOrders] = await db.select({ count: sql<number>`count(*)` }).from(ordersTable).where(gte(ordersTable.createdAt, todayStart));
    const [todayRevenue] = await db.select({ sum: sql<number>`coalesce(sum(total_amount), 0)` }).from(ordersTable).where(gte(ordersTable.createdAt, todayStart));

    const fiveMinAgo = new Date(Date.now() - 5 * 60 * 1000);
    const [onlineCount] = await db.select({ count: sql<number>`count(*)` }).from(usersTable).where(
      sql`last_activity_at >= ${fiveMinAgo}`
    );

    res.json({
      totalUsers: Number(totalUsers.count),
      totalOrders: Number(totalOrders.count),
      totalRevenue: Number(totalRevenue.sum),
      todayOrders: Number(todayOrders.count),
      todayRevenue: Number(todayRevenue.sum),
      onlineUsers: Number(onlineCount.count),
      pendingOrders: Number(pendingOrders.count),
      totalProducts: Number(totalProducts.count),
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "SERVER_ERROR" });
  }
});

router.get("/online-users", requireAdmin, async (req, res) => {
  try {
    const fiveMinAgo = new Date(Date.now() - 5 * 60 * 1000);
    const users = await db.select().from(usersTable).where(
      sql`last_activity_at >= ${fiveMinAgo}`
    ).limit(50);

    res.json({
      count: users.length,
      users: users.map(u => ({
        id: u.id,
        name: u.name,
        phone: u.phone,
        email: u.email,
        role: u.role,
        createdAt: u.createdAt,
        lastLoginAt: u.lastLoginAt,
      })),
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "SERVER_ERROR" });
  }
});

export default router;

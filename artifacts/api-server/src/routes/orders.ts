import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { ordersTable, orderItemsTable, cartItemsTable, productsTable, categoriesTable } from "@workspace/db";
import { eq, and, desc } from "drizzle-orm";
import { requireAuth, requireAdmin } from "../middlewares/auth.js";

const router: IRouter = Router();

async function getOrderWithItems(orderId: number) {
  const [order] = await db.select().from(ordersTable).where(eq(ordersTable.id, orderId)).limit(1);
  if (!order) return null;

  const items = await db.select({
    item: orderItemsTable,
    product: productsTable,
    category: categoriesTable,
  }).from(orderItemsTable)
    .leftJoin(productsTable, eq(orderItemsTable.productId, productsTable.id))
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .where(eq(orderItemsTable.orderId, orderId));

  return {
    ...order,
    totalAmount: Number(order.totalAmount),
    items: items.map(i => ({
      id: i.item.id,
      productId: i.item.productId,
      quantity: i.item.quantity,
      price: Number(i.item.price),
      useInstallment: i.item.useInstallment,
      product: i.product ? {
        ...i.product,
        price: Number(i.product.price),
        installmentRate: i.product.installmentRate ? Number(i.product.installmentRate) : null,
        images: JSON.parse(i.product.images || "[]"),
        category: i.category || null,
      } : null,
    }))
  };
}

router.get("/", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).userId;
    const orders = await db.select().from(ordersTable)
      .where(eq(ordersTable.userId, userId))
      .orderBy(desc(ordersTable.createdAt));

    const fullOrders = await Promise.all(orders.map(o => getOrderWithItems(o.id)));
    res.json(fullOrders.filter(Boolean));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "SERVER_ERROR" });
  }
});

router.post("/", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).userId;
    const { phone, paymentMethod, deliveryType, deliveryAddress, pickupPoint, useInstallment, installmentMonths } = req.body;

    const cartItems = await db.select({
      cartItem: cartItemsTable,
      product: productsTable,
    }).from(cartItemsTable)
      .leftJoin(productsTable, eq(cartItemsTable.productId, productsTable.id))
      .where(eq(cartItemsTable.userId, userId));

    if (cartItems.length === 0) {
      res.status(400).json({ error: "CART_EMPTY", message: "Cart is empty" });
      return;
    }

    let totalAmount = cartItems.reduce((sum, i) => {
      return sum + Number(i.product?.price || 0) * i.cartItem.quantity;
    }, 0);

    if (useInstallment && installmentMonths) {
      totalAmount = totalAmount * 1.20;
    }

    const estimatedDelivery = deliveryType === "delivery"
      ? new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toLocaleDateString("uz-UZ")
      : new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toLocaleDateString("uz-UZ");

    const [order] = await db.insert(ordersTable).values({
      userId,
      totalAmount: totalAmount.toString(),
      paymentMethod,
      deliveryType,
      deliveryAddress,
      pickupPoint,
      estimatedDelivery,
      useInstallment: useInstallment || false,
      installmentMonths,
      phone,
    }).returning();

    await db.insert(orderItemsTable).values(
      cartItems.map(i => ({
        orderId: order.id,
        productId: i.cartItem.productId,
        quantity: i.cartItem.quantity,
        price: (Number(i.product?.price || 0)).toString(),
        useInstallment: i.cartItem.useInstallment,
      }))
    );

    await db.delete(cartItemsTable).where(eq(cartItemsTable.userId, userId));

    res.status(201).json(await getOrderWithItems(order.id));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "SERVER_ERROR" });
  }
});

router.get("/:id", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).userId;
    const id = Number(req.params.id);
    const order = await getOrderWithItems(id);
    if (!order || (order.userId !== userId && (req as any).role !== "admin")) {
      res.status(404).json({ error: "NOT_FOUND" });
      return;
    }
    res.json(order);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "SERVER_ERROR" });
  }
});

export const adminOrdersRouter: IRouter = Router();

adminOrdersRouter.get("/", requireAdmin, async (req, res) => {
  try {
    const { status, page = "1" } = req.query;
    const limit = 20;
    const offset = (Number(page) - 1) * limit;

    let query = db.select().from(ordersTable);
    const orders = status
      ? await query.where(eq(ordersTable.status, status as any)).orderBy(desc(ordersTable.createdAt)).limit(limit).offset(offset)
      : await query.orderBy(desc(ordersTable.createdAt)).limit(limit).offset(offset);

    const fullOrders = await Promise.all(orders.map(o => getOrderWithItems(o.id)));
    res.json({ orders: fullOrders.filter(Boolean), total: fullOrders.length, page: Number(page) });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "SERVER_ERROR" });
  }
});

adminOrdersRouter.put("/:id/status", requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { status } = req.body;
    await db.update(ordersTable).set({ status }).where(eq(ordersTable.id, id));
    res.json(await getOrderWithItems(id));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "SERVER_ERROR" });
  }
});

export default router;

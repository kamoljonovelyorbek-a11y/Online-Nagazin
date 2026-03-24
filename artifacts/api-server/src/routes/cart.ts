import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { cartItemsTable, productsTable, categoriesTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAuth } from "../middlewares/auth.js";

const router: IRouter = Router();

async function getCartForUser(userId: number) {
  const items = await db.select({
    cartItem: cartItemsTable,
    product: productsTable,
    category: categoriesTable,
  }).from(cartItemsTable)
    .leftJoin(productsTable, eq(cartItemsTable.productId, productsTable.id))
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .where(eq(cartItemsTable.userId, userId));

  let total = 0;
  const mappedItems = items.map(i => {
    const product = i.product ? {
      ...i.product,
      price: Number(i.product.price),
      installmentRate: i.product.installmentRate ? Number(i.product.installmentRate) : null,
      images: JSON.parse(i.product.images || "[]"),
      category: i.category || null,
    } : null;
    const itemTotal = Number(i.product?.price || 0) * i.cartItem.quantity;
    total += itemTotal;
    return {
      id: i.cartItem.id,
      productId: i.cartItem.productId,
      product,
      quantity: i.cartItem.quantity,
      useInstallment: i.cartItem.useInstallment,
      installmentMonths: i.cartItem.installmentMonths,
    };
  });

  return { items: mappedItems, total, itemCount: mappedItems.reduce((s, i) => s + i.quantity, 0) };
}

router.get("/", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).userId;
    res.json(await getCartForUser(userId));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "SERVER_ERROR" });
  }
});

router.post("/", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).userId;
    const { productId, quantity, useInstallment, installmentMonths } = req.body;

    const existing = await db.select().from(cartItemsTable)
      .where(and(eq(cartItemsTable.userId, userId), eq(cartItemsTable.productId, productId)))
      .limit(1);

    if (existing.length > 0) {
      await db.update(cartItemsTable)
        .set({ quantity: existing[0].quantity + quantity, useInstallment: useInstallment || false, installmentMonths })
        .where(eq(cartItemsTable.id, existing[0].id));
    } else {
      await db.insert(cartItemsTable).values({ userId, productId, quantity, useInstallment: useInstallment || false, installmentMonths });
    }

    res.json(await getCartForUser(userId));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "SERVER_ERROR" });
  }
});

router.put("/:itemId", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).userId;
    const itemId = Number(req.params.itemId);
    const { quantity, useInstallment, installmentMonths } = req.body;

    await db.update(cartItemsTable)
      .set({ quantity, useInstallment: useInstallment ?? false, installmentMonths })
      .where(and(eq(cartItemsTable.id, itemId), eq(cartItemsTable.userId, userId)));

    res.json(await getCartForUser(userId));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "SERVER_ERROR" });
  }
});

router.delete("/:itemId", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).userId;
    const itemId = Number(req.params.itemId);
    await db.delete(cartItemsTable).where(and(eq(cartItemsTable.id, itemId), eq(cartItemsTable.userId, userId)));
    res.json(await getCartForUser(userId));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "SERVER_ERROR" });
  }
});

router.delete("/", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).userId;
    await db.delete(cartItemsTable).where(eq(cartItemsTable.userId, userId));
    res.json({ success: true, message: "Cart cleared" });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "SERVER_ERROR" });
  }
});

export default router;

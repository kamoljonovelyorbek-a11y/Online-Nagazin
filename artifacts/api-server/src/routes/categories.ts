import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { categoriesTable, productsTable } from "@workspace/db";
import { eq, count } from "drizzle-orm";
import { requireAdmin } from "../middlewares/auth.js";

const router: IRouter = Router();

router.get("/", async (req, res) => {
  try {
    const categories = await db.select().from(categoriesTable);
    const productCounts = await db.select({
      categoryId: productsTable.categoryId,
      count: count()
    }).from(productsTable).groupBy(productsTable.categoryId);

    const countMap = new Map(productCounts.map(pc => [pc.categoryId, Number(pc.count)]));

    res.json(categories.map(cat => ({
      ...cat,
      productCount: countMap.get(cat.id) || 0
    })));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "SERVER_ERROR" });
  }
});

router.post("/", requireAdmin, async (req, res) => {
  try {
    const { nameUz, nameRu, nameEn, icon } = req.body;
    const slug = nameEn.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
    const [cat] = await db.insert(categoriesTable).values({ nameUz, nameRu, nameEn, slug, icon }).returning();
    res.status(201).json({ ...cat, productCount: 0 });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "SERVER_ERROR" });
  }
});

router.put("/:id", requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { nameUz, nameRu, nameEn, icon } = req.body;
    const [cat] = await db.update(categoriesTable).set({ nameUz, nameRu, nameEn, icon }).where(eq(categoriesTable.id, id)).returning();
    res.json({ ...cat, productCount: 0 });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "SERVER_ERROR" });
  }
});

router.delete("/:id", requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    await db.delete(categoriesTable).where(eq(categoriesTable.id, id));
    res.json({ success: true, message: "Category deleted" });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "SERVER_ERROR" });
  }
});

export default router;

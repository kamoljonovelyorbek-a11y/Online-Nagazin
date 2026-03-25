import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { productsTable, categoriesTable } from "@workspace/db";
import { eq, and, ilike, or, sql, desc, asc, gte, lte } from "drizzle-orm";
import { requireAdmin } from "../middlewares/auth.js";

const router: IRouter = Router();

function formatProduct(p: any, cat?: any) {
  return {
    ...p,
    price: Number(p.price),
    originalPrice: p.originalPrice ? Number(p.originalPrice) : null,
    installmentRate: p.installmentRate ? Number(p.installmentRate) : null,
    images: JSON.parse(p.images || "[]"),
    category: cat || null,
  };
}

router.get("/", async (req, res) => {
  try {
    const { categoryId, search, page = "1", limit = "12", featured, sort, minPrice, maxPrice } = req.query;
    const offset = (Number(page) - 1) * Number(limit);

    const conditions: any[] = [];
    if (categoryId) conditions.push(eq(productsTable.categoryId, Number(categoryId)));
    if (featured === "true") conditions.push(eq(productsTable.featured, true));
    if (minPrice) conditions.push(gte(productsTable.price, String(minPrice)));
    if (maxPrice) conditions.push(lte(productsTable.price, String(maxPrice)));
    if (search) conditions.push(or(
      ilike(productsTable.nameUz, `%${search}%`),
      ilike(productsTable.nameRu, `%${search}%`),
      ilike(productsTable.nameEn, `%${search}%`),
    )!);

    let orderBy: any;
    if (sort === "price_asc") orderBy = asc(productsTable.price);
    else if (sort === "price_desc") orderBy = desc(productsTable.price);
    else if (sort === "newest") orderBy = desc(productsTable.createdAt);
    else orderBy = desc(productsTable.featured);

    const baseQuery = db.select({ product: productsTable, category: categoriesTable })
      .from(productsTable)
      .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id));

    const countQuery = db.select({ count: sql<number>`count(*)` }).from(productsTable);
    const [totalRow] = conditions.length
      ? await countQuery.where(and(...conditions))
      : await countQuery;

    const rows = conditions.length
      ? await baseQuery.where(and(...conditions)).orderBy(orderBy).limit(Number(limit)).offset(offset)
      : await baseQuery.orderBy(orderBy).limit(Number(limit)).offset(offset);

    res.json({
      products: rows.map(r => formatProduct(r.product, r.category)),
      total: Number(totalRow.count),
      page: Number(page),
      limit: Number(limit),
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "SERVER_ERROR" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [row] = await db.select({
      product: productsTable,
      category: categoriesTable
    }).from(productsTable)
      .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
      .where(eq(productsTable.id, id))
      .limit(1);

    if (!row) {
      res.status(404).json({ error: "NOT_FOUND" });
      return;
    }

    res.json(formatProduct(row.product, row.category));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "SERVER_ERROR" });
  }
});

router.post("/", requireAdmin, async (req, res) => {
  try {
    const body = req.body;
    const [product] = await db.insert(productsTable).values({
      ...body,
      images: JSON.stringify(body.images || []),
    }).returning();
    res.status(201).json(formatProduct(product));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "SERVER_ERROR" });
  }
});

router.put("/:id", requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const body = req.body;
    const [product] = await db.update(productsTable).set({
      ...body,
      images: JSON.stringify(body.images || []),
    }).where(eq(productsTable.id, id)).returning();
    res.json(formatProduct(product));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "SERVER_ERROR" });
  }
});

router.delete("/:id", requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    await db.delete(productsTable).where(eq(productsTable.id, id));
    res.json({ success: true, message: "Product deleted" });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "SERVER_ERROR" });
  }
});

export default router;

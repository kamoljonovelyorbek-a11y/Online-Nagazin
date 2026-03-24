import { type Express } from "express";
import healthRouter from "./health.js";
import authRouter from "./auth.js";
import categoriesRouter from "./categories.js";
import productsRouter from "./products.js";
import cartRouter from "./cart.js";
import ordersRouter, { adminOrdersRouter } from "./orders.js";
import adminRouter from "./admin.js";
import usersRouter from "./users.js";

export function registerRoutes(app: Express) {
  app.use("/api", healthRouter);
  app.use("/api/auth", authRouter);
  app.use("/api/categories", categoriesRouter);
  app.use("/api/products", productsRouter);
  app.use("/api/cart", cartRouter);
  app.use("/api/orders", ordersRouter);
  app.use("/api/admin/orders", adminOrdersRouter);
  app.use("/api/admin", adminRouter);
  app.use("/api/users", usersRouter);
}

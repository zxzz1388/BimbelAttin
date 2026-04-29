import { Router, type IRouter } from "express";
import { db, discountsTable } from "@workspace/db";
import { asc, eq } from "drizzle-orm";
import {
  ListDiscountsResponse,
  CreateDiscountBody,
  ValidateDiscountQueryParams,
  ValidateDiscountResponse,
  UpdateDiscountBody,
  UpdateDiscountResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/discounts", async (_req, res) => {
  const rows = await db.select().from(discountsTable).orderBy(asc(discountsTable.id));
  const data = ListDiscountsResponse.parse(rows);
  res.json(data);
});

router.post("/discounts", async (req, res) => {
  const body = CreateDiscountBody.parse(req.body);
  const [row] = await db
    .insert(discountsTable)
    .values({ ...body, code: body.code.toUpperCase() })
    .returning();
  res.status(201).json(row);
});

router.get("/discounts/validate", async (req, res) => {
  const params = ValidateDiscountQueryParams.parse(req.query);
  const [row] = await db
    .select()
    .from(discountsTable)
    .where(eq(discountsTable.code, params.code.toUpperCase()));
  const data = ValidateDiscountResponse.parse({
    valid: !!(row && row.active),
    pct: row?.active ? row.pct : 0,
    code: row?.code ?? params.code.toUpperCase(),
    description: row?.description ?? null,
  });
  res.json(data);
});

router.put("/discounts/:id", async (req, res) => {
  const id = Number(req.params.id);
  const body = UpdateDiscountBody.parse(req.body);
  const updates = body.code ? { ...body, code: body.code.toUpperCase() } : body;
  const [row] = await db
    .update(discountsTable)
    .set(updates)
    .where(eq(discountsTable.id, id))
    .returning();
  if (!row) {
    res.status(404).json({ message: "Diskon tidak ditemukan" });
    return;
  }
  const data = UpdateDiscountResponse.parse(row);
  res.json(data);
});

router.delete("/discounts/:id", async (req, res) => {
  const id = Number(req.params.id);
  await db.delete(discountsTable).where(eq(discountsTable.id, id));
  res.status(204).send();
});

export default router;

import { Router, type IRouter } from "express";
import { db, siteConfigTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

router.get("/config", async (_req, res) => {
  const rows = await db.select().from(siteConfigTable);
  const obj: Record<string, string> = {};
  for (const r of rows) obj[r.key] = r.value;
  res.json(obj);
});

router.get("/config/:key", async (req, res) => {
  const [row] = await db.select().from(siteConfigTable).where(eq(siteConfigTable.key, req.params.key));
  if (!row) {
    res.json({ key: req.params.key, value: null });
    return;
  }
  res.json(row);
});

router.put("/config/:key", async (req, res) => {
  const { key } = req.params;
  const { value } = req.body;
  if (value === undefined) {
    res.status(400).json({ error: "value required" });
    return;
  }

  const existing = await db.select().from(siteConfigTable).where(eq(siteConfigTable.key, key));
  if (existing.length > 0) {
    const [row] = await db.update(siteConfigTable).set({ value: String(value) }).where(eq(siteConfigTable.key, key)).returning();
    res.json(row);
  } else {
    const [row] = await db.insert(siteConfigTable).values({ key, value: String(value) }).returning();
    res.json(row);
  }
});

export default router;

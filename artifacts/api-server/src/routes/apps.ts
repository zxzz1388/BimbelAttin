import { Router, type IRouter } from "express";
import { db, appsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { CreateAppBody, UpdateAppBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/apps", async (_req, res) => {
  const rows = await db.select().from(appsTable).orderBy(desc(appsTable.createdAt));
  res.json(
    rows.map((r) => ({
      ...r,
      createdAt: r.createdAt instanceof Date ? r.createdAt.toISOString() : r.createdAt,
    })),
  );
});

router.post("/apps", async (req, res) => {
  const data = CreateAppBody.parse(req.body);
  const [row] = await db
    .insert(appsTable)
    .values({
      name: data.name,
      description: data.description ?? null,
      url: data.url,
      iconUrl: data.iconUrl ?? null,
      category: data.category ?? null,
    })
    .returning();
  res.status(201).json({
    ...row,
    createdAt: row!.createdAt instanceof Date ? row!.createdAt.toISOString() : row!.createdAt,
  });
});

router.patch("/apps/:id", async (req, res) => {
  const id = Number(req.params.id);
  const data = UpdateAppBody.parse(req.body);
  const [row] = await db
    .update(appsTable)
    .set({
      name: data.name,
      description: data.description ?? null,
      url: data.url,
      iconUrl: data.iconUrl ?? null,
      category: data.category ?? null,
    })
    .where(eq(appsTable.id, id))
    .returning();
  if (!row) return res.status(404).json({ message: "Not found" });
  res.json({
    ...row,
    createdAt: row.createdAt instanceof Date ? row.createdAt.toISOString() : row.createdAt,
  });
});

router.delete("/apps/:id", async (req, res) => {
  const id = Number(req.params.id);
  await db.delete(appsTable).where(eq(appsTable.id, id));
  res.status(204).end();
});

export default router;

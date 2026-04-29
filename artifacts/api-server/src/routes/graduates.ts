import { Router, type IRouter } from "express";
import { db, graduatesTable } from "@workspace/db";
import { desc, eq } from "drizzle-orm";
import {
  ListGraduatesResponse,
  CreateGraduateBody,
  UpdateGraduateBody,
  UpdateGraduateResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/graduates", async (_req, res) => {
  const rows = await db
    .select()
    .from(graduatesTable)
    .orderBy(desc(graduatesTable.createdAt));
  const data = ListGraduatesResponse.parse(rows);
  res.json(data);
});

router.post("/graduates", async (req, res) => {
  const body = CreateGraduateBody.parse(req.body);
  const [row] = await db.insert(graduatesTable).values(body).returning();
  res.status(201).json(row);
});

router.put("/graduates/:id", async (req, res) => {
  const id = Number(req.params.id);
  const body = UpdateGraduateBody.parse(req.body);
  const [row] = await db
    .update(graduatesTable)
    .set(body)
    .where(eq(graduatesTable.id, id))
    .returning();
  if (!row) {
    res.status(404).json({ message: "Lulusan tidak ditemukan" });
    return;
  }
  const data = UpdateGraduateResponse.parse(row);
  res.json(data);
});

router.delete("/graduates/:id", async (req, res) => {
  const id = Number(req.params.id);
  await db.delete(graduatesTable).where(eq(graduatesTable.id, id));
  res.status(204).send();
});

export default router;

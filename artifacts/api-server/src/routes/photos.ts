import { Router, type IRouter } from "express";
import { db, photosTable } from "@workspace/db";
import { desc, eq } from "drizzle-orm";
import {
  ListPhotosResponse,
  ListPhotosQueryParams,
  CreatePhotoBody,
  UpdatePhotoBody,
  UpdatePhotoResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/photos", async (req, res) => {
  const params = ListPhotosQueryParams.parse(req.query);
  const rows = params.cat
    ? await db
        .select()
        .from(photosTable)
        .where(eq(photosTable.cat, params.cat))
        .orderBy(desc(photosTable.createdAt))
    : await db.select().from(photosTable).orderBy(desc(photosTable.createdAt));
  const data = ListPhotosResponse.parse(rows);
  res.json(data);
});

router.post("/photos", async (req, res) => {
  const body = CreatePhotoBody.parse(req.body);
  const [row] = await db.insert(photosTable).values(body).returning();
  res.status(201).json(row);
});

router.put("/photos/:id", async (req, res) => {
  const id = Number(req.params.id);
  const body = UpdatePhotoBody.parse(req.body);
  const [row] = await db
    .update(photosTable)
    .set(body)
    .where(eq(photosTable.id, id))
    .returning();
  if (!row) {
    res.status(404).json({ message: "Foto tidak ditemukan" });
    return;
  }
  const data = UpdatePhotoResponse.parse(row);
  res.json(data);
});

router.delete("/photos/:id", async (req, res) => {
  const id = Number(req.params.id);
  await db.delete(photosTable).where(eq(photosTable.id, id));
  res.status(204).send();
});

export default router;

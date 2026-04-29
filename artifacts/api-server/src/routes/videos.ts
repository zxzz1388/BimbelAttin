import { Router, type IRouter } from "express";
import { db, videosTable } from "@workspace/db";
import { desc, eq } from "drizzle-orm";
import {
  ListVideosResponse,
  CreateVideoBody,
  UpdateVideoBody,
  UpdateVideoResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/videos", async (_req, res) => {
  const rows = await db.select().from(videosTable).orderBy(desc(videosTable.createdAt));
  const data = ListVideosResponse.parse(rows);
  res.json(data);
});

router.post("/videos", async (req, res) => {
  const body = CreateVideoBody.parse(req.body);
  const [row] = await db.insert(videosTable).values(body).returning();
  res.status(201).json(row);
});

router.put("/videos/:id", async (req, res) => {
  const id = Number(req.params.id);
  const body = UpdateVideoBody.parse(req.body);
  const [row] = await db
    .update(videosTable)
    .set(body)
    .where(eq(videosTable.id, id))
    .returning();
  if (!row) {
    res.status(404).json({ message: "Video tidak ditemukan" });
    return;
  }
  const data = UpdateVideoResponse.parse(row);
  res.json(data);
});

router.delete("/videos/:id", async (req, res) => {
  const id = Number(req.params.id);
  await db.delete(videosTable).where(eq(videosTable.id, id));
  res.status(204).send();
});

export default router;

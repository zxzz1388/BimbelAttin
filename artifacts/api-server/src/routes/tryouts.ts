import { Router, type IRouter } from "express";
import { db, tryoutsTable, type TryoutQuestion } from "@workspace/db";
import { desc, eq } from "drizzle-orm";
import {
  ListTryoutsResponse,
  CreateTryoutBody,
  GetTryoutResponse,
  UpdateTryoutBody,
  UpdateTryoutResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/tryouts", async (_req, res) => {
  const rows = await db.select().from(tryoutsTable).orderBy(desc(tryoutsTable.createdAt));
  const summary = rows.map((r) => ({
    id: r.id,
    title: r.title,
    description: r.description,
    cat: r.cat,
    grade: r.grade,
    subject: r.subject,
    duration: r.duration,
    questionCount: Array.isArray(r.questions) ? r.questions.length : 0,
    createdAt: r.createdAt,
  }));
  const data = ListTryoutsResponse.parse(summary);
  res.json(data);
});

router.post("/tryouts", async (req, res) => {
  const body = CreateTryoutBody.parse(req.body);
  const [row] = await db
    .insert(tryoutsTable)
    .values({
      title: body.title,
      description: body.description ?? null,
      cat: body.cat ?? null,
      grade: body.grade ?? null,
      subject: body.subject ?? null,
      duration: body.duration ?? null,
      questions: body.questions as TryoutQuestion[],
    })
    .returning();
  const data = GetTryoutResponse.parse(row);
  res.status(201).json(data);
});

router.get("/tryouts/:id", async (req, res) => {
  const id = Number(req.params.id);
  const [row] = await db.select().from(tryoutsTable).where(eq(tryoutsTable.id, id));
  if (!row) {
    res.status(404).json({ message: "Try out tidak ditemukan" });
    return;
  }
  const data = GetTryoutResponse.parse(row);
  res.json(data);
});

// PATCH — matches OpenAPI spec operationId: updateTryout
router.patch("/tryouts/:id", async (req, res) => {
  const id = Number(req.params.id);
  const body = UpdateTryoutBody.parse(req.body);
  const updates: Record<string, unknown> = {};
  if (body.title !== undefined) updates.title = body.title;
  if (body.description !== undefined) updates.description = body.description;
  if (body.cat !== undefined) updates.cat = body.cat;
  if (body.grade !== undefined) updates.grade = body.grade;
  if (body.subject !== undefined) updates.subject = body.subject;
  if (body.duration !== undefined) updates.duration = body.duration;
  if (body.questions !== undefined) updates.questions = body.questions;
  const [row] = await db
    .update(tryoutsTable)
    .set(updates)
    .where(eq(tryoutsTable.id, id))
    .returning();
  if (!row) {
    res.status(404).json({ message: "Try out tidak ditemukan" });
    return;
  }
  const data = UpdateTryoutResponse.parse(row);
  res.json(data);
});

router.delete("/tryouts/:id", async (req, res) => {
  const id = Number(req.params.id);
  await db.delete(tryoutsTable).where(eq(tryoutsTable.id, id));
  res.status(204).send();
});

export default router;

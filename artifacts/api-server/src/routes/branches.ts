import { Router, type IRouter } from "express";
import { db, branchesTable } from "@workspace/db";
import { asc, eq } from "drizzle-orm";
import {
  ListBranchesResponse,
  CreateBranchBody,
  GetBranchResponse,
  UpdateBranchBody,
  UpdateBranchResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/branches", async (_req, res) => {
  const rows = await db.select().from(branchesTable).orderBy(asc(branchesTable.id));
  const data = ListBranchesResponse.parse(rows);
  res.json(data);
});

router.post("/branches", async (req, res) => {
  const body = CreateBranchBody.parse(req.body);
  const [row] = await db.insert(branchesTable).values(body).returning();
  const data = GetBranchResponse.parse(row);
  res.status(201).json(data);
});

router.get("/branches/:id", async (req, res) => {
  const id = Number(req.params.id);
  const [row] = await db.select().from(branchesTable).where(eq(branchesTable.id, id));
  if (!row) {
    res.status(404).json({ message: "Cabang tidak ditemukan" });
    return;
  }
  const data = GetBranchResponse.parse(row);
  res.json(data);
});

router.put("/branches/:id", async (req, res) => {
  const id = Number(req.params.id);
  const body = UpdateBranchBody.parse(req.body);
  const [row] = await db
    .update(branchesTable)
    .set(body)
    .where(eq(branchesTable.id, id))
    .returning();
  if (!row) {
    res.status(404).json({ message: "Cabang tidak ditemukan" });
    return;
  }
  const data = UpdateBranchResponse.parse(row);
  res.json(data);
});

router.delete("/branches/:id", async (req, res) => {
  const id = Number(req.params.id);
  await db.delete(branchesTable).where(eq(branchesTable.id, id));
  res.status(204).send();
});

export default router;

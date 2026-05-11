import { Router, type IRouter } from "express";
import { db, branchesTable, marketingTable } from "@workspace/db";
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

// PATCH — matches OpenAPI spec operationId: updateBranch
router.patch("/branches/:id", async (req, res) => {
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

// ── Marketing CRUD ──────────────────────────────────────────────────────────

router.get("/admin/marketing", async (_req, res) => {
  const rows = await db.select().from(marketingTable).orderBy(asc(marketingTable.id));
  res.json(rows);
});

router.post("/admin/marketing", async (req, res) => {
  const { name, username, password, discCode } = req.body as {
    name: string; username: string; password: string; discCode: string;
  };
  const [row] = await db.insert(marketingTable).values({ name, username, password, discCode }).returning();
  res.status(201).json(row);
});

router.patch("/admin/marketing/:id", async (req, res) => {
  const id = Number(req.params.id);
  const { name, username, password, discCode } = req.body as {
    name?: string; username?: string; password?: string; discCode?: string;
  };
  const updates: Partial<typeof marketingTable.$inferInsert> = {};
  if (name !== undefined) updates.name = name;
  if (username !== undefined) updates.username = username;
  if (password !== undefined) updates.password = password;
  if (discCode !== undefined) updates.discCode = discCode;
  const [row] = await db.update(marketingTable).set(updates).where(eq(marketingTable.id, id)).returning();
  if (!row) { res.status(404).json({ message: "Tidak ditemukan" }); return; }
  res.json(row);
});

router.delete("/admin/marketing/:id", async (req, res) => {
  const id = Number(req.params.id);
  await db.delete(marketingTable).where(eq(marketingTable.id, id));
  res.status(204).send();
});

// Super admin: view all branch + marketing credentials
router.get("/admin/credentials", async (_req, res) => {
  const branches = await db
    .select({
      id: branchesTable.id,
      name: branchesTable.name,
      city: branchesTable.city,
      username: branchesTable.username,
      password: branchesTable.password,
    })
    .from(branchesTable)
    .orderBy(asc(branchesTable.id));

  const marketing = await db
    .select({
      id: marketingTable.id,
      name: marketingTable.name,
      username: marketingTable.username,
      password: marketingTable.password,
      discCode: marketingTable.discCode,
    })
    .from(marketingTable)
    .orderBy(asc(marketingTable.id));

  res.json({ branches, marketing });
});

export default router;

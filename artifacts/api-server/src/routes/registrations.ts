import { Router, type IRouter } from "express";
import { db, registrationsTable, discountsTable, branchesTable } from "@workspace/db";
import { and, desc, eq, sql } from "drizzle-orm";
import {
  ListRegistrationsResponse,
  ListRegistrationsQueryParams,
  CreateRegistrationBody,
  UpdateRegistrationBody,
  UpdateRegistrationResponse,
  BulkDeleteRegistrationsBody,
  BulkDeleteRegistrationsResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/registrations", async (req, res) => {
  const params = ListRegistrationsQueryParams.parse(req.query);
  const conditions = [];
  if (params.branchId !== undefined && params.branchId !== null) {
    conditions.push(eq(registrationsTable.branchId, params.branchId));
  }
  if (params.status) {
    conditions.push(eq(registrationsTable.status, params.status));
  }
  if (params.discCode) {
    conditions.push(eq(registrationsTable.discCode, params.discCode));
  }
  const where = conditions.length ? and(...conditions) : undefined;
  const rows = await db
    .select()
    .from(registrationsTable)
    .where(where)
    .orderBy(desc(registrationsTable.createdAt));
  const data = ListRegistrationsResponse.parse(rows);
  res.json(data);
});

router.post("/registrations", async (req, res) => {
  const body = CreateRegistrationBody.parse(req.body);
  let discPct = 0;
  let discCode: string | null = null;
  if (body.discCode) {
    const [d] = await db
      .select()
      .from(discountsTable)
      .where(eq(discountsTable.code, body.discCode.toUpperCase()));
    if (d && d.active) {
      discPct = d.pct;
      discCode = d.code;
      await db
        .update(discountsTable)
        .set({ used: sql`${discountsTable.used} + 1` })
        .where(eq(discountsTable.id, d.id));
    }
  }
  let branchId = body.branchId ?? null;
  if (branchId === null && body.branch) {
    const [b] = await db
      .select()
      .from(branchesTable)
      .where(eq(branchesTable.name, body.branch));
    if (b) branchId = b.id;
  }
  const [row] = await db
    .insert(registrationsTable)
    .values({
      name: body.name,
      phone: body.phone,
      parentPhone: body.parentPhone ?? null,
      email: body.email ?? null,
      school: body.school ?? null,
      grade: body.grade ?? null,
      program: body.program,
      branch: body.branch,
      branchId,
      message: body.message ?? null,
      status: "Baru",
      discCode,
      discPct,
    })
    .returning();
  res.status(201).json(row);
});

// PATCH — matches OpenAPI spec operationId: updateRegistration
router.patch("/registrations/:id", async (req, res) => {
  const id = Number(req.params.id);
  const body = UpdateRegistrationBody.parse(req.body);
  const [row] = await db
    .update(registrationsTable)
    .set({ status: body.status })
    .where(eq(registrationsTable.id, id))
    .returning();
  if (!row) {
    res.status(404).json({ message: "Pendaftaran tidak ditemukan" });
    return;
  }
  const data = UpdateRegistrationResponse.parse(row);
  res.json(data);
});

router.delete("/registrations/:id", async (req, res) => {
  const id = Number(req.params.id);
  await db.delete(registrationsTable).where(eq(registrationsTable.id, id));
  res.status(204).send();
});

router.post("/registrations/bulk-delete", async (req, res) => {
  const body = BulkDeleteRegistrationsInput.parse(req.body);
  const conditions = [];
  if (body.branchId !== undefined && body.branchId !== null) {
    conditions.push(eq(registrationsTable.branchId, body.branchId));
  }
  if (body.discCode) {
    conditions.push(eq(registrationsTable.discCode, body.discCode));
  }
  const where = conditions.length ? and(...conditions) : undefined;
  const deletedRows = await db.delete(registrationsTable).where(where).returning();
  const data = BulkDeleteRegistrationsResult.parse({ deleted: deletedRows.length });
  res.json(data);
});

export default router;

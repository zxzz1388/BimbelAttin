import { Router, type IRouter } from "express";
import { db, paymentsTable, registrationsTable } from "@workspace/db";
import { desc, eq } from "drizzle-orm";

const router: IRouter = Router();

function genInvoice() {
  const d = new Date();
  const yyyymmdd = d.toISOString().slice(0, 10).replace(/-/g, "");
  const rnd = Math.floor(1000 + Math.random() * 9000);
  return `INV-${yyyymmdd}-${rnd}`;
}

function deriveStatus(
  programCost: number,
  voucherAmount: number,
  totalPaid: number,
  dueDate: string | null | undefined
): string {
  const remaining = programCost - voucherAmount - totalPaid;
  if (remaining <= 0) return "Lunas";
  if (dueDate && new Date(dueDate) < new Date()) return "Menunggak";
  return "Cicilan";
}

router.get("/payments", async (req, res) => {
  const { branchId, program, status } = req.query;

  const allPayments = await db
    .select({
      id: paymentsTable.id,
      registrationId: paymentsTable.registrationId,
      invoiceNo: paymentsTable.invoiceNo,
      programCost: paymentsTable.programCost,
      voucherCode: paymentsTable.voucherCode,
      voucherName: paymentsTable.voucherName,
      voucherAmount: paymentsTable.voucherAmount,
      totalPaid: paymentsTable.totalPaid,
      dueDate: paymentsTable.dueDate,
      paymentMethod: paymentsTable.paymentMethod,
      notes: paymentsTable.notes,
      status: paymentsTable.status,
      createdAt: paymentsTable.createdAt,
      updatedAt: paymentsTable.updatedAt,
      regName: registrationsTable.name,
      regPhone: registrationsTable.phone,
      regEmail: registrationsTable.email,
      regSchool: registrationsTable.school,
      regGrade: registrationsTable.grade,
      regProgram: registrationsTable.program,
      regBranch: registrationsTable.branch,
      regBranchId: registrationsTable.branchId,
      regDiscPct: registrationsTable.discPct,
    })
    .from(paymentsTable)
    .leftJoin(registrationsTable, eq(paymentsTable.registrationId, registrationsTable.id))
    .orderBy(desc(paymentsTable.createdAt));

  let rows = allPayments;
  if (branchId) rows = rows.filter((r) => r.regBranchId === Number(branchId));
  if (program) rows = rows.filter((r) => r.regProgram === program);
  if (status) rows = rows.filter((r) => r.status === status);

  res.json(rows);
});

router.get("/payments/:id", async (req, res) => {
  const id = Number(req.params.id);
  const [row] = await db.select().from(paymentsTable).where(eq(paymentsTable.id, id));
  if (!row) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.json(row);
});

router.post("/payments", async (req, res) => {
  const { registrationId, programCost = 0, voucherCode, voucherName, voucherAmount = 0, totalPaid = 0, dueDate, paymentMethod, notes } = req.body;
  if (!registrationId) {
    res.status(400).json({ error: "registrationId required" });
    return;
  }

  const status = deriveStatus(programCost, voucherAmount, totalPaid, dueDate);
  const invoiceNo = genInvoice();

  const [row] = await db.insert(paymentsTable).values({
    registrationId: Number(registrationId),
    invoiceNo,
    programCost: Number(programCost),
    voucherCode: voucherCode || null,
    voucherName: voucherName || null,
    voucherAmount: Number(voucherAmount),
    totalPaid: Number(totalPaid),
    dueDate: dueDate || null,
    paymentMethod: paymentMethod || null,
    notes: notes || null,
    status,
  }).returning();
  res.status(201).json(row);
});

router.patch("/payments/:id", async (req, res) => {
  const id = Number(req.params.id);
  const [existing] = await db.select().from(paymentsTable).where(eq(paymentsTable.id, id));
  if (!existing) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  const { programCost, voucherAmount, totalPaid, dueDate, paymentMethod, notes, addAmount } = req.body;

  const newProgramCost = programCost !== undefined ? Number(programCost) : existing.programCost;
  const newVoucherAmount = voucherAmount !== undefined ? Number(voucherAmount) : existing.voucherAmount;
  const newTotalPaid = addAmount !== undefined
    ? existing.totalPaid + Number(addAmount)
    : totalPaid !== undefined ? Number(totalPaid) : existing.totalPaid;
  const newDueDate = dueDate !== undefined ? dueDate : existing.dueDate;
  const newPaymentMethod = paymentMethod !== undefined ? paymentMethod : existing.paymentMethod;
  const newNotes = notes !== undefined ? notes : existing.notes;
  const newStatus = deriveStatus(newProgramCost, newVoucherAmount, newTotalPaid, newDueDate);

  const [row] = await db
    .update(paymentsTable)
    .set({
      programCost: newProgramCost,
      voucherAmount: newVoucherAmount,
      totalPaid: newTotalPaid,
      dueDate: newDueDate,
      paymentMethod: newPaymentMethod || null,
      notes: newNotes || null,
      status: newStatus,
      updatedAt: new Date(),
    })
    .where(eq(paymentsTable.id, id))
    .returning();
  res.json(row);
});

router.delete("/payments/:id", async (req, res) => {
  const id = Number(req.params.id);
  await db.delete(paymentsTable).where(eq(paymentsTable.id, id));
  res.json({ ok: true });
});

export default router;

import { Router, type IRouter } from "express";
import {
  db,
  registrationsTable,
  branchesTable,
  videosTable,
  photosTable,
  graduatesTable,
  tryoutsTable,
} from "@workspace/db";
import { count, countDistinct, eq, and, desc } from "drizzle-orm";
import {
  GetStatsOverviewResponse,
  GetAdminStatsResponse,
  GetAdminStatsQueryParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/stats/overview", async (_req, res) => {
  const [b] = await db.select({ v: count() }).from(branchesTable);
  const [pr] = await db.select({ v: countDistinct(branchesTable.province) }).from(branchesTable);
  const [v] = await db.select({ v: count() }).from(videosTable);
  const [p] = await db.select({ v: count() }).from(photosTable);
  const [g] = await db.select({ v: count() }).from(graduatesTable);
  const [r] = await db.select({ v: count() }).from(registrationsTable);
  const data = GetStatsOverviewResponse.parse({
    totalBranches: b?.v ?? 0,
    totalProvinces: pr?.v ?? 0,
    totalVideos: v?.v ?? 0,
    totalPhotos: p?.v ?? 0,
    totalGraduates: g?.v ?? 0,
    totalRegistrations: r?.v ?? 0,
  });
  res.json(data);
});

router.get("/stats/admin", async (req, res) => {
  const parsed = GetAdminStatsQueryParams.parse(req.query);
  const branchId = parsed.branchId ?? null;
  const filter = (status: string) =>
    branchId !== null
      ? and(eq(registrationsTable.status, status), eq(registrationsTable.branchId, branchId))
      : eq(registrationsTable.status, status);
  const [baru] = await db.select({ v: count() }).from(registrationsTable).where(filter("Baru"));
  const [setuju] = await db.select({ v: count() }).from(registrationsTable).where(filter("Disetujui"));
  const [tolak] = await db.select({ v: count() }).from(registrationsTable).where(filter("Ditolak"));
  const totalQ =
    branchId !== null
      ? db.select({ v: count() }).from(registrationsTable).where(eq(registrationsTable.branchId, branchId))
      : db.select({ v: count() }).from(registrationsTable);
  const [total] = await totalQ;
  const [v] = await db.select({ v: count() }).from(videosTable);
  const [p] = await db.select({ v: count() }).from(photosTable);
  const [g] = await db.select({ v: count() }).from(graduatesTable);
  const [t] = await db.select({ v: count() }).from(tryoutsTable);

  const recentQ =
    branchId !== null
      ? db.select().from(registrationsTable).where(eq(registrationsTable.branchId, branchId)).orderBy(desc(registrationsTable.createdAt)).limit(5)
      : db.select().from(registrationsTable).orderBy(desc(registrationsTable.createdAt)).limit(5);
  const recent = await recentQ;

  const data = GetAdminStatsResponse.parse({
    totalRegistrations: total?.v ?? 0,
    newRegistrations: baru?.v ?? 0,
    approvedRegistrations: setuju?.v ?? 0,
    rejectedRegistrations: tolak?.v ?? 0,
    totalVideos: v?.v ?? 0,
    totalPhotos: p?.v ?? 0,
    totalGraduates: g?.v ?? 0,
    totalTryouts: t?.v ?? 0,
    recentRegistrations: recent.map((r) => ({
      ...r,
      createdAt: r.createdAt instanceof Date ? r.createdAt.toISOString() : r.createdAt,
    })),
  });
  res.json(data);
});

export default router;

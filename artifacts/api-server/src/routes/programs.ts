import { Router, type IRouter } from "express";
import { db, programsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

const DEFAULT_PROGRAMS = [
  {
    type: "reguler",
    title: "Program Reguler",
    description: "Program bimbingan belajar reguler untuk siswa SD, SMP, dan SMA. Pembelajaran terstruktur dengan modul lengkap dan pengajar berpengalaman untuk meningkatkan pemahaman materi pelajaran sekolah.",
    features: [
      "Pembelajaran 3x per minggu",
      "Modul belajar terstruktur",
      "Try Out berkala",
      "Konsultasi dengan pengajar",
      "Laporan perkembangan bulanan",
      "Kelas maksimal 10 siswa",
    ],
  },
  {
    type: "intensif",
    title: "Program Intensif",
    description: "Program intensif khusus persiapan UTBK/SNBT dan ujian masuk perguruan tinggi negeri. Dirancang untuk siswa kelas 12 dan alumni yang ingin lolos PTN impian.",
    features: [
      "Pembelajaran 5x per minggu",
      "Mentoring intensif 1-on-1",
      "Simulasi UTBK lengkap",
      "Pembahasan soal mendalam",
      "Strategi mengerjakan soal",
      "Prediksi nilai & rekomendasi prodi",
      "Kelas maksimal 8 siswa",
    ],
  },
];

async function ensureDefaultPrograms() {
  const existing = await db.select().from(programsTable);
  if (existing.length === 0) {
    await db.insert(programsTable).values(DEFAULT_PROGRAMS);
  }
}

router.get("/programs", async (_req, res) => {
  await ensureDefaultPrograms();
  const rows = await db.select().from(programsTable);
  res.json(rows);
});

router.patch("/programs/:id", async (req, res) => {
  const id = Number(req.params.id);
  const { title, description, features } = req.body;

  const updates: Partial<{ title: string; description: string; features: string[] }> = {};
  if (title !== undefined) updates.title = title;
  if (description !== undefined) updates.description = description;
  if (features !== undefined) updates.features = features;

  const [row] = await db
    .update(programsTable)
    .set(updates)
    .where(eq(programsTable.id, id))
    .returning();

  if (!row) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.json(row);
});

export default router;

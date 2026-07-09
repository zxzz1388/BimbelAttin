import { Router, type IRouter } from "express";
import { db, programsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

const DEFAULT_PROGRAMS = [
  {
    type: "calistung",
    title: "Program Calistung",
    description: "Belajar membaca, menulis, dan berhitung dengan metode menyenangkan untuk siswa SD kelas awal.",
    target: "Siswa Kelas 1–3 SD",
    duration: "Fleksibel / Berkelanjutan",
    features: [
      "Metode belajar sambil bermain",
      "Modul membaca, menulis & berhitung",
      "Pendampingan personal tentor",
      "Laporan perkembangan berkala",
      "Kelas kecil & nyaman",
    ],
  },
  {
    type: "reguler",
    title: "Program Reguler",
    description: "Cocok untuk siswa SMP & SMA yang ingin belajar konsisten sepanjang tahun ajaran.",
    target: "Siswa Kelas 4–12 SD/SMP/SMA",
    duration: "1 Semester / 1 Tahun",
    features: [
      "2–3 pertemuan per minggu",
      "Modul lengkap & latihan soal",
      "Konsultasi dengan tentor",
      "Try out berkala",
      "Materi sesuai kurikulum sekolah",
    ],
  },
  {
    type: "intensif",
    title: "Program Intensif",
    description: "Persiapan penuh menjelang UTBK/SNBT, dengan materi padat dan drilling soal intensif.",
    target: "Siswa Kelas 12 & Alumni SMA",
    duration: "3–6 Bulan",
    features: [
      "Kelas harian (5–6 hari/minggu)",
      "Drilling 1.000+ soal UTBK",
      "Simulasi UTBK mingguan",
      "Pembahasan personal",
      "Kunci jawaban & strategi",
    ],
  },
];

async function ensureDefaultPrograms() {
  const existing = await db.select().from(programsTable);
  if (existing.length === 0) {
    await db.insert(programsTable).values(DEFAULT_PROGRAMS);
    return;
  }
  const missing = DEFAULT_PROGRAMS.filter((def) => !existing.some((r) => r.type === def.type));
  if (missing.length > 0) {
    await db.insert(programsTable).values(missing);
  }
  for (const def of DEFAULT_PROGRAMS) {
    const row = existing.find((r) => r.type === def.type);
    if (row && !row.target) {
      await db.update(programsTable)
        .set({ target: def.target, duration: def.duration })
        .where(eq(programsTable.type, def.type));
    }
  }
}

router.get("/programs", async (_req, res) => {
  await ensureDefaultPrograms();
  const rows = await db.select().from(programsTable);
  res.json(rows);
});

router.patch("/programs/:id", async (req, res) => {
  const id = Number(req.params.id);
  const { title, description, target, duration, features } = req.body;

  const updates: Partial<{ title: string; description: string; target: string; duration: string; features: string[] }> = {};
  if (title !== undefined) updates.title = title;
  if (description !== undefined) updates.description = description;
  if (target !== undefined) updates.target = target;
  if (duration !== undefined) updates.duration = duration;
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

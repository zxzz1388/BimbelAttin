import { SiteLayout } from "@/components/site-layout";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BookOpen, CheckCircle2, Clock, GraduationCap, Users } from "lucide-react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

type ProgramData = {
  id: number;
  type: string;
  title: string;
  description: string;
  target?: string | null;
  duration?: string | null;
  features: string[];
};

const FALLBACK: ProgramData[] = [
  {
    id: 1,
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
    id: 2,
    type: "reguler",
    title: "Program Reguler",
    description: "Cocok untuk siswa SD-SMA yang ingin belajar konsisten sepanjang tahun ajaran.",
    target: "Siswa Kelas 4–12 SD/SMP/SMA",
    duration: "2 Semester / 1 Tahun",
    features: [
      "4 pertemuan per minggu",
      "Modul lengkap & latihan soal",
      "Konsultasi dengan tentor",
      "Try out berkala",
      "Materi sesuai kurikulum sekolah",
    ],
  },
  {
    id: 3,
    type: "intensif",
    title: "Program Intensif",
    description: "Persiapan penuh menjelang UTBK/SNBT, dengan materi padat dan drilling soal intensif.",
    target: "Siswa Kelas 12 & Alumni SMA",
    duration: "2 Bulan",
    features: [
      "Kelas harian (5–6 hari/minggu)",
      "Drilling 1.000+ soal UTBK",
      "Simulasi UTBK mingguan",
      "Pembahasan personal",
      "Kunci jawaban & strategi",
    ],
  },
];

const PROGRAM_META: Record<string, { accent: string; accentDark: string; icon: typeof BookOpen; order: number }> = {
  calistung: { accent: "#2f9e5c", accentDark: "#237a46", icon: Users, order: 0 },
  reguler: { accent: "#c8102e", accentDark: "#a00d24", icon: BookOpen, order: 1 },
  intensif: { accent: "#d4a017", accentDark: "#b8860b", icon: GraduationCap, order: 2 },
};

function metaFor(type: string) {
  return PROGRAM_META[type] ?? { accent: "#c8102e", accentDark: "#a00d24", icon: BookOpen, order: 99 };
}

export default function ProgramPage() {
  const { data: programs = FALLBACK } = useQuery<ProgramData[]>({
    queryKey: ["programs-public"],
    queryFn: async () => {
      const res = await fetch(`${BASE}/api/programs`);
      if (!res.ok) throw new Error("Gagal memuat program");
      return res.json();
    },
    staleTime: 5 * 60 * 1000,
  });

  const sorted = [...programs].sort((a, b) => metaFor(a.type).order - metaFor(b.type).order);

  return (
    <SiteLayout>
      <section className="container mx-auto px-4 py-16 md:py-24">
        <div className="max-w-3xl">
          <Badge variant="secondary" className="mb-4">Program</Badge>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Pilih program yang <span className="text-primary">tepat</span> untukmu.
          </h1>
          <p className="text-lg text-muted-foreground">
            Setiap program dirancang dengan kurikulum berbasis pengalaman puluhan tahun mengantar siswa lolos ke PTN ternama Indonesia.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mt-12">
          {sorted.map((p, i) => {
            const meta = metaFor(p.type);
            const accentColor = meta.accent;
            const Icon = meta.icon;
            return (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: i * 0.1 }}
              >
                <Card className="h-full border-t-4" style={{ borderTopColor: accentColor }}>
                  <CardContent className="p-8">
                    <div
                      className="w-12 h-12 rounded-lg flex items-center justify-center mb-5"
                      style={{ background: `${accentColor}18`, color: accentColor }}
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                    <h2 className="text-2xl font-bold mb-2">{p.title}</h2>
                    <p className="text-muted-foreground mb-5">{p.description}</p>

                    {(p.target || p.duration) && (
                      <div className="space-y-2.5 mb-5 p-3 rounded-lg bg-muted/40 border border-border/50">
                        {p.target && (
                          <div className="flex gap-2.5 items-center text-sm">
                            <Users className="w-4 h-4 shrink-0" style={{ color: accentColor }} />
                            <span className="text-muted-foreground">Target:</span>
                            <span className="font-semibold">{p.target}</span>
                          </div>
                        )}
                        {p.duration && (
                          <div className="flex gap-2.5 items-center text-sm">
                            <Clock className="w-4 h-4 shrink-0" style={{ color: accentColor }} />
                            <span className="text-muted-foreground">Durasi:</span>
                            <span className="font-semibold">{p.duration}</span>
                          </div>
                        )}
                      </div>
                    )}

                    {p.features.length > 0 && (
                      <div className="space-y-2 mb-7">
                        {p.features.map((f) => (
                          <div key={f} className="flex gap-2 text-sm">
                            <CheckCircle2
                              className="w-4 h-4 flex-shrink-0 mt-0.5"
                              style={{ color: accentColor }}
                            />
                            <span>{f}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    <Button asChild className="w-full" style={{ background: `linear-gradient(135deg,${accentColor},${meta.accentDark})` }}>
                      <Link href="/daftar">Daftar Program Ini</Link>
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>

        <Card className="mt-10 bg-muted/40">
          <CardContent className="p-8 text-center">
            <h3 className="text-xl font-bold mb-2">Masih bingung memilih?</h3>
            <p className="text-muted-foreground mb-4">
              Konsultasikan kebutuhan belajarmu langsung dengan tim akademik kami via WhatsApp.
            </p>
            <Button asChild>
              <Link href="/cabang">Hubungi Cabang Terdekat</Link>
            </Button>
          </CardContent>
        </Card>
      </section>
    </SiteLayout>
  );
}

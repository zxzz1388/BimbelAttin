import { SiteLayout } from "@/components/site-layout";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BookOpen, CheckCircle2, Clock, Trophy, Users } from "lucide-react";
import { Link } from "wouter";
import { motion } from "framer-motion";

const programs = [
  {
    name: "Program Reguler",
    icon: BookOpen,
    color: "primary",
    description:
      "Cocok untuk siswa SMP & SMA yang ingin belajar konsisten sepanjang tahun ajaran.",
    details: [
      "2–3 pertemuan per minggu",
      "Modul lengkap & latihan soal",
      "Konsultasi dengan tentor",
      "Try out berkala",
      "Materi sesuai kurikulum sekolah",
    ],
    target: "Siswa Kelas 7–12 SMP/SMA",
    duration: "1 Semester / 1 Tahun",
  },
  {
    name: "Program Intensif",
    icon: Trophy,
    color: "secondary",
    description:
      "Persiapan penuh menjelang UTBK/SNBT, dengan materi padat dan drilling soal intensif.",
    details: [
      "Kelas harian (5–6 hari/minggu)",
      "Drilling 1.000+ soal UTBK",
      "Simulasi UTBK mingguan",
      "Pembahasan personal",
      "Kunci jawaban & strategi",
    ],
    target: "Siswa Kelas 12 & Alumni SMA",
    duration: "3–6 Bulan",
  },
];

export default function ProgramPage() {
  return (
    <SiteLayout>
      <section className="container mx-auto px-4 py-16 md:py-24">
        <div className="max-w-3xl">
          <Badge variant="secondary" className="mb-4">Program</Badge>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Pilih program yang <span className="text-primary">tepat</span> untukmu.
          </h1>
          <p className="text-lg text-muted-foreground">
            Setiap program dirancang dengan kurikulum berbasis pengalaman puluhan
            tahun mengantar siswa lolos ke PTN ternama Indonesia.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mt-12">
          {programs.map((p, i) => (
            <motion.div
              key={p.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: i * 0.1 }}
            >
              <Card className={`h-full border-2 ${p.color === "secondary" ? "border-secondary/40" : ""}`}>
                <CardContent className="p-8">
                  <div
                    className={`w-12 h-12 rounded-lg flex items-center justify-center mb-5 ${
                      p.color === "secondary"
                        ? "bg-secondary/15 text-secondary"
                        : "bg-primary/10 text-primary"
                    }`}
                  >
                    <p.icon className="w-6 h-6" />
                  </div>
                  <h2 className="text-2xl font-bold mb-2">{p.name}</h2>
                  <p className="text-muted-foreground mb-6">{p.description}</p>

                  <div className="space-y-3 mb-6">
                    <div className="flex gap-3 items-center text-sm">
                      <Users className="w-4 h-4 text-muted-foreground" />
                      <span className="text-muted-foreground">Target:</span>
                      <span className="font-medium">{p.target}</span>
                    </div>
                    <div className="flex gap-3 items-center text-sm">
                      <Clock className="w-4 h-4 text-muted-foreground" />
                      <span className="text-muted-foreground">Durasi:</span>
                      <span className="font-medium">{p.duration}</span>
                    </div>
                  </div>

                  <div className="space-y-2 mb-6">
                    {p.details.map((d) => (
                      <div key={d} className="flex gap-2 text-sm">
                        <CheckCircle2
                          className={`w-4 h-4 flex-shrink-0 mt-0.5 ${
                            p.color === "secondary" ? "text-secondary" : "text-primary"
                          }`}
                        />
                        <span>{d}</span>
                      </div>
                    ))}
                  </div>

                  <Button asChild className="w-full" variant={p.color === "secondary" ? "default" : "default"}>
                    <Link href="/daftar">Daftar Program Ini</Link>
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          ))}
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

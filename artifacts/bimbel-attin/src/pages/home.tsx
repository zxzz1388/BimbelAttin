import { useRef } from "react";
import { Link } from "wouter";
import { motion, useScroll, useTransform } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  GraduationCap,
  Image as ImageIcon,
  MapPin,
  PlayCircle,
  Sparkles,
  Trophy,
  Users,
} from "lucide-react";
import {
  useGetStatsOverview,
  useListBranches,
  useListGraduates,
  useListVideos,
} from "@workspace/api-client-react";
import { SiteLayout } from "@/components/site-layout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { youtubeThumb } from "@/lib/youtube";
import imgKelas from "@assets/3C18D5A6-D638-48A1-914E-9073207CCF74_1777883526586.png";
import imgKonsultasi from "@assets/DD7EBB56-F902-4481-B9A7-78AA0AA0D1C3_1777883526587.png";
import imgTryout from "@assets/826EB7B9-3AEE-420E-AB98-9D3DCD226DC2_1777883526587.png";

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.55 },
};

function ParallaxSection({
  img,
  children,
  overlayClass = "bg-black/60",
  minHeight = "min-h-[340px] md:min-h-[420px]",
}: {
  img: string;
  children: React.ReactNode;
  overlayClass?: string;
  minHeight?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-18%", "18%"]);

  return (
    <section ref={ref} className={`relative overflow-hidden ${minHeight} flex items-center`}>
      <motion.div
        style={{ y }}
        className="absolute inset-0 w-full h-[136%] -top-[18%]"
      >
        <img src={img} alt="" className="w-full h-full object-cover" draggable={false} />
      </motion.div>
      <div className={`absolute inset-0 ${overlayClass}`} />
      <div className="relative z-10 w-full container mx-auto px-4">
        {children}
      </div>
    </section>
  );
}

export default function Home() {
  const { data: stats } = useGetStatsOverview();
  const { data: branches } = useListBranches();
  const { data: videos } = useListVideos();
  const { data: graduates } = useListGraduates();

  const featuredVideos = (videos ?? []).slice(0, 3);
  const featuredGraduates = (graduates ?? []).slice(0, 3);

  /* ── Hero parallax ref ── */
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: heroProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroBgY = useTransform(heroProgress, [0, 1], ["0%", "28%"]);

  return (
    <SiteLayout>

      {/* ── HERO ── */}
      <section ref={heroRef} className="relative overflow-hidden min-h-[88vh] flex items-center">
        {/* Parallax photo background */}
        <motion.div style={{ y: heroBgY }} className="absolute inset-0 w-full h-[130%] -top-[15%]">
          <img src={imgKelas} alt="Kelas Bimbel Attin" className="w-full h-full object-cover" draggable={false} />
        </motion.div>
        {/* Very light vignette — photo stays clearly visible */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/20" />

        <div className="relative z-10 container mx-auto px-4 pt-24 pb-28 md:pt-32 md:pb-36">
          {/* Text on localized dark glass panel — left half only */}
          <div className="max-w-xl">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="bg-black/55 backdrop-blur-md rounded-2xl p-7 md:p-10 border border-white/10 shadow-2xl"
            >
              <Badge className="mb-5 px-3 py-1 text-sm gap-2 bg-primary text-white border-transparent">
                <Sparkles className="w-3.5 h-3.5" /> Persiapan UTBK/SNBT 2026
              </Badge>

              <motion.h1
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.1 }}
                className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight mb-5 leading-[1.08] text-white"
              >
                Langkah Pasti{" "}
                <span className="text-primary">Menuju PTN</span>{" "}
                <span className="text-secondary">Impian Anda.</span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="text-sm md:text-base text-white/85 mb-7"
              >
                Bimbingan belajar terpercaya dengan {stats?.totalBranches ?? 11} cabang di Sumatera Barat &amp; Bengkulu.
                Metode modern, pengajar berpengalaman, dan ribuan alumni yang telah lolos PTN ternama.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
                className="flex flex-wrap gap-3"
              >
                <Button asChild size="lg" className="gap-2 shadow-lg">
                  <Link href="/daftar">Daftar Sekarang <ArrowRight className="w-4 h-4" /></Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="border-white/40 text-white hover:bg-white/10 hover:text-white">
                  <Link href="/program">Lihat Program</Link>
                </Button>
                <Button asChild size="lg" variant="ghost" className="text-white/80 hover:text-white hover:bg-white/10">
                  <Link href="/aplikasi">Coba Try Out Online</Link>
                </Button>
              </motion.div>
            </motion.div>
          </div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.45 }}
            className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 md:gap-4 mt-14 md:mt-20"
          >
            {[
              { label: "Cabang", value: stats?.totalBranches ?? 11, icon: MapPin },
              { label: "Video Belajar", value: stats?.totalVideos ?? 0, icon: PlayCircle },
              { label: "Foto Kegiatan", value: stats?.totalPhotos ?? 0, icon: ImageIcon },
              { label: "Angkatan Lulusan", value: stats?.totalGraduates ?? 0, icon: Trophy },
              { label: "Pendaftar", value: stats?.totalRegistrations ?? 0, icon: Users },
            ].map((s) => (
              <Card key={s.label} className="border-white/10 bg-white/10 backdrop-blur-sm hover-elevate">
                <CardContent className="p-4 md:p-5">
                  <s.icon className="w-5 h-5 text-primary mb-2 md:mb-3" />
                  <div className="text-2xl md:text-3xl font-extrabold text-white">{s.value}</div>
                  <div className="text-[10px] md:text-xs text-white/60 uppercase tracking-wider mt-1">{s.label}</div>
                </CardContent>
              </Card>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── PROGRAMS ── */}
      <section className="container mx-auto px-4 py-16 md:py-24">
        <motion.div {...fadeUp} className="max-w-2xl mb-10 md:mb-12">
          <Badge variant="outline" className="mb-3">Program Unggulan</Badge>
          <h2 className="text-3xl md:text-4xl font-extrabold mb-3">Dua jalur, satu tujuan: PTN.</h2>
          <p className="text-muted-foreground">
            Pilih program yang paling sesuai dengan ritme belajarmu, dari kelas reguler yang fleksibel
            hingga kelas intensif penuh menjelang ujian.
          </p>
        </motion.div>
        <div className="grid md:grid-cols-2 gap-5 md:gap-6">
          <motion.div {...fadeUp} transition={{ duration: 0.5 }}>
            <Card className="h-full border-2 hover-elevate">
              <CardContent className="p-7 md:p-8">
                <div className="w-12 h-12 rounded-lg bg-primary/10 text-primary flex items-center justify-center mb-5">
                  <BookOpen className="w-6 h-6" />
                </div>
                <h3 className="text-2xl font-extrabold mb-2">Program Reguler</h3>
                <p className="text-muted-foreground mb-5">
                  Kelas mingguan dengan jadwal fleksibel, cocok untuk siswa SMP &amp; SMA yang ingin
                  belajar konsisten sepanjang tahun.
                </p>
                <ul className="space-y-2 text-sm mb-6">
                  <li className="flex gap-2"><span className="text-primary font-bold">•</span> 2–3 pertemuan per minggu</li>
                  <li className="flex gap-2"><span className="text-primary font-bold">•</span> Modul lengkap &amp; latihan soal</li>
                  <li className="flex gap-2"><span className="text-primary font-bold">•</span> Tryout berkala</li>
                </ul>
                <Button asChild variant="outline">
                  <Link href="/program">Pelajari lebih lanjut</Link>
                </Button>
              </CardContent>
            </Card>
          </motion.div>
          <motion.div {...fadeUp} transition={{ duration: 0.5, delay: 0.1 }}>
            <Card className="h-full border-2 border-secondary/40 bg-gradient-to-br from-secondary/5 to-transparent hover-elevate">
              <CardContent className="p-7 md:p-8">
                <div className="w-12 h-12 rounded-lg bg-secondary/15 text-secondary flex items-center justify-center mb-5">
                  <Trophy className="w-6 h-6" />
                </div>
                <h3 className="text-2xl font-extrabold mb-2">Program Intensif</h3>
                <p className="text-muted-foreground mb-5">
                  Persiapan penuh menjelang UTBK/SNBT, dengan materi padat,
                  drilling soal, dan simulasi try out berskala nasional.
                </p>
                <ul className="space-y-2 text-sm mb-6">
                  <li className="flex gap-2"><span className="text-secondary font-bold">•</span> Kelas harian</li>
                  <li className="flex gap-2"><span className="text-secondary font-bold">•</span> Drilling 1.000+ soal</li>
                  <li className="flex gap-2"><span className="text-secondary font-bold">•</span> Simulasi UTBK mingguan</li>
                </ul>
                <Button asChild>
                  <Link href="/program">Pelajari lebih lanjut</Link>
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </section>

      {/* ── PARALLAX BANNER — Konsultasi Jurusan ── */}
      <ParallaxSection
        img={imgKonsultasi}
        overlayClass="bg-black/15"
        minHeight="min-h-[380px] md:min-h-[480px]"
      >
        <div className="py-12 md:py-16 flex">
          <motion.div {...fadeUp} className="bg-black/60 backdrop-blur-md rounded-2xl p-7 md:p-10 border border-white/10 shadow-2xl max-w-lg">
            <Badge className="mb-5 bg-secondary text-secondary-foreground border-transparent">Layanan Eksklusif</Badge>
            <h2 className="text-2xl md:text-4xl font-extrabold text-white mb-4 leading-tight">
              Konsultasi Jurusan<br />Bersama Pakar Kami.
            </h2>
            <p className="text-white/80 text-sm md:text-base mb-7">
              Rencanakan masa depanmu bersama konselor berpengalaman Bimbel Attin.
              Temukan jurusan PTN terbaik sesuai potensi dan impianmu.
            </p>
            <Button asChild size="lg" className="gap-2">
              <Link href="/cabang">Hubungi Cabang Terdekat <ArrowRight className="w-4 h-4" /></Link>
            </Button>
          </motion.div>
        </div>
      </ParallaxSection>

      {/* ── BRANCHES ── */}
      <section className="bg-muted/30 py-16 md:py-20">
        <div className="container mx-auto px-4">
          <motion.div {...fadeUp} className="max-w-2xl mb-10">
            <Badge variant="outline" className="mb-3">Jaringan Cabang</Badge>
            <h2 className="text-3xl md:text-4xl font-extrabold mb-3">{branches?.length ?? 11} cabang siap menyambutmu.</h2>
            <p className="text-muted-foreground">Tersebar di Sumatera Barat dan Bengkulu, dekat dengan rumahmu.</p>
          </motion.div>
          <div className="flex flex-wrap gap-2 md:gap-3">
            {(branches ?? []).map((b, i) => (
              <motion.div
                key={b.id}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3, delay: i * 0.03 }}
              >
                <Link
                  href="/cabang"
                  className="inline-flex items-center gap-2 px-3 py-1.5 md:px-4 md:py-2 rounded-full border border-border bg-card hover:border-primary hover:text-primary transition-colors text-sm font-medium"
                >
                  <MapPin className="w-3.5 h-3.5" /> {b.name}
                </Link>
              </motion.div>
            ))}
          </div>
          <div className="mt-8">
            <Button asChild variant="outline">
              <Link href="/cabang">Lihat semua cabang <ArrowRight className="w-4 h-4 ml-1" /></Link>
            </Button>
          </div>
        </div>
      </section>

      {/* ── VIDEOS ── */}
      {featuredVideos.length > 0 && (
        <section className="container mx-auto px-4 py-16 md:py-20">
          <motion.div {...fadeUp} className="flex items-end justify-between mb-10">
            <div className="max-w-2xl">
              <Badge variant="outline" className="mb-3">Materi Belajar</Badge>
              <h2 className="text-3xl md:text-4xl font-extrabold mb-3">Video pembelajaran terbaru.</h2>
              <p className="text-muted-foreground">Akses materi dari pengajar Bimbel Attin, kapan saja.</p>
            </div>
            <Button asChild variant="ghost" className="hidden md:inline-flex">
              <Link href="/video">Lihat semua <ArrowRight className="w-4 h-4 ml-1" /></Link>
            </Button>
          </motion.div>
          <div className="grid md:grid-cols-3 gap-5 md:gap-6">
            {featuredVideos.map((v, i) => {
              const thumb = youtubeThumb(v.dataUrl);
              return (
                <motion.div key={v.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.4, delay: i * 0.1 }}>
                  <Link href="/video">
                    <Card className="overflow-hidden hover-elevate group">
                      <div className="aspect-video bg-muted relative overflow-hidden">
                        {thumb ? (
                          <img src={thumb} alt={v.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <PlayCircle className="w-12 h-12 text-muted-foreground" />
                          </div>
                        )}
                        <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <PlayCircle className="w-14 h-14 text-white" />
                        </div>
                      </div>
                      <CardContent className="p-5">
                        <Badge variant="secondary" className="mb-2">{v.subject}</Badge>
                        <h3 className="font-semibold leading-snug mb-1">{v.title}</h3>
                        <p className="text-xs text-muted-foreground">{v.level}</p>
                      </CardContent>
                    </Card>
                  </Link>
                </motion.div>
              );
            })}
          </div>
          <div className="mt-6 md:hidden">
            <Button asChild variant="outline" className="w-full">
              <Link href="/video">Lihat semua video <ArrowRight className="w-4 h-4 ml-1" /></Link>
            </Button>
          </div>
        </section>
      )}

      {/* ── PARALLAX BANNER — Try Out ── */}
      <ParallaxSection
        img={imgTryout}
        overlayClass="bg-black/10"
        minHeight="min-h-[380px] md:min-h-[460px]"
      >
        <div className="py-12 md:py-16 flex justify-end">
          <motion.div {...fadeUp} className="bg-primary/80 backdrop-blur-md rounded-2xl p-7 md:p-10 border border-white/15 shadow-2xl max-w-lg">
            <Badge className="mb-5 bg-white/20 text-white border-transparent">Try Out Online</Badge>
            <h2 className="text-2xl md:text-4xl font-extrabold text-white mb-4 leading-tight">
              Uji Kemampuanmu<br />Sekarang Juga!
            </h2>
            <p className="text-white/85 text-sm md:text-base mb-7">
              Berlatih, terbiasa, berprestasi. Ribuan soal UTBK/SNBT terstruktur
              dengan pembahasan lengkap dari pengajar Bimbel Attin.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg" variant="secondary" className="gap-2">
                <Link href="/tryout">Mulai Try Out <ArrowRight className="w-4 h-4" /></Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="border-white/40 text-white hover:bg-white/15 hover:text-white">
                <Link href="/aplikasi">Lihat Semua Paket</Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </ParallaxSection>

      {/* ── GRADUATES ── */}
      {featuredGraduates.length > 0 && (
        <section className="bg-gradient-to-br from-primary/5 via-background to-secondary/5 py-16 md:py-20">
          <div className="container mx-auto px-4">
            <motion.div {...fadeUp} className="max-w-2xl mb-10">
              <Badge variant="outline" className="mb-3">Lulusan Kami</Badge>
              <h2 className="text-3xl md:text-4xl font-extrabold mb-3">Ribuan alumni di kampus terbaik Indonesia.</h2>
              <p className="text-muted-foreground">UI, ITB, UGM, UNAND, UNP, dan banyak lagi.</p>
            </motion.div>
            <div className="grid md:grid-cols-3 gap-5 md:gap-6">
              {featuredGraduates.map((g, i) => (
                <motion.div key={g.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.4, delay: i * 0.1 }}>
                  <Card className="h-full hover-elevate">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="w-12 h-12 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                          <GraduationCap className="w-6 h-6" />
                        </div>
                        <Badge variant="secondary">{g.year}</Badge>
                      </div>
                      <div className="text-4xl font-extrabold text-primary">{g.count}</div>
                      <p className="text-sm text-muted-foreground mt-1 mb-3">siswa lolos PTN</p>
                      <p className="text-sm">{g.caption}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
            <div className="mt-8">
              <Button asChild variant="outline">
                <Link href="/lulusan">Lihat semua angkatan <ArrowRight className="w-4 h-4 ml-1" /></Link>
              </Button>
            </div>
          </div>
        </section>
      )}

      {/* ── CTA ── */}
      <section className="container mx-auto px-4 py-16 md:py-20">
        <Card className="overflow-hidden border-2">
          <div className="grid md:grid-cols-2">
            <div className="p-8 md:p-12 lg:p-14">
              <Badge variant="secondary" className="mb-4">Mulai Sekarang</Badge>
              <h2 className="text-3xl md:text-4xl font-extrabold mb-4">Siap memulai perjalanan menuju PTN?</h2>
              <p className="text-muted-foreground mb-6">
                Daftar dalam 2 menit. Tim Bimbel Attin akan langsung menghubungi Anda
                via WhatsApp untuk informasi jadwal dan biaya.
              </p>
              <div className="flex flex-wrap gap-3">
                <Button asChild size="lg"><Link href="/daftar">Daftar Sekarang</Link></Button>
                <Button asChild size="lg" variant="outline"><Link href="/cabang">Hubungi Cabang</Link></Button>
              </div>
            </div>
            <div className="relative overflow-hidden bg-gradient-to-br from-primary to-primary/70 p-8 md:p-12 lg:p-14 text-primary-foreground flex flex-col justify-center">
              <Trophy className="w-10 h-10 mb-4 opacity-80" />
              <p className="text-xl md:text-2xl font-semibold leading-snug">
                "Bimbel Attin bukan sekadar tempat les, tapi keluarga kedua yang
                mengantar saya sampai ke ITB."
              </p>
              <p className="mt-4 text-sm opacity-80">— Alumni Angkatan 2024</p>
            </div>
          </div>
        </Card>
      </section>

    </SiteLayout>
  );
}

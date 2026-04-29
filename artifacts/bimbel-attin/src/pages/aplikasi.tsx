import { Link } from "wouter";
import { SiteLayout } from "@/components/site-layout";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ClipboardList, ArrowRight, Sparkles, ExternalLink } from "lucide-react";
import { motion } from "framer-motion";
import { useListApps } from "@workspace/api-client-react";

export default function AplikasiPage() {
  const { data: apps = [] } = useListApps();

  return (
    <SiteLayout>
      <section className="container mx-auto px-4 py-12 md:py-24">
        <div className="max-w-3xl mb-10 md:mb-12">
          <Badge variant="secondary" className="mb-4">Aplikasi</Badge>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold mb-4 leading-tight">
            Aplikasi belajar dari Bimbel Attin.
          </h1>
          <p className="text-base md:text-lg text-muted-foreground">
            Platform try out online & aplikasi pendukung resmi untuk siswa Bimbel Attin Indonesia.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-5 max-w-5xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <Card className="overflow-hidden border-2 hover-elevate h-full">
              <div className="bg-gradient-to-br from-primary to-primary/70 p-7 md:p-10 text-primary-foreground">
                <div className="w-14 h-14 md:w-16 md:h-16 rounded-2xl bg-white/15 backdrop-blur flex items-center justify-center mb-5">
                  <ClipboardList className="w-7 h-7 md:w-8 md:h-8" />
                </div>
                <Badge className="bg-white/20 text-white border-transparent mb-3">
                  <Sparkles className="w-3 h-3 mr-1" /> Tersedia
                </Badge>
                <h2 className="text-2xl md:text-3xl font-extrabold mb-2">Try Out Online Bimbel Attin</h2>
                <p className="text-primary-foreground/85 text-sm md:text-base">
                  Asah kemampuan UTBK/SNBT-mu dengan paket soal terkurasi langsung dari pengajar terbaik.
                </p>
              </div>
              <CardContent className="p-6 md:p-8">
                <div className="grid grid-cols-3 gap-3 md:gap-4 mb-5 md:mb-6">
                  <div>
                    <p className="text-[10px] md:text-xs text-muted-foreground uppercase tracking-wider mb-1">Subtes</p>
                    <p className="font-semibold text-xs md:text-sm">TPS, MTK, Literasi</p>
                  </div>
                  <div>
                    <p className="text-[10px] md:text-xs text-muted-foreground uppercase tracking-wider mb-1">Format</p>
                    <p className="font-semibold text-xs md:text-sm">Pilihan Ganda</p>
                  </div>
                  <div>
                    <p className="text-[10px] md:text-xs text-muted-foreground uppercase tracking-wider mb-1">Pembahasan</p>
                    <p className="font-semibold text-xs md:text-sm">Tersedia</p>
                  </div>
                </div>
                <Button asChild size="lg" className="w-full gap-2">
                  <Link href="/tryout">
                    Mulai Try Out <ArrowRight className="w-4 h-4" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </motion.div>

          {apps.map((a, i) => (
            <motion.div
              key={a.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 + i * 0.05 }}
            >
              <Card className="overflow-hidden border-2 hover-elevate h-full">
                <div className="p-7 md:p-10 bg-gradient-to-br from-secondary/15 to-secondary/5">
                  <div className="flex items-start gap-4 mb-4">
                    {a.iconUrl ? (
                      <img src={a.iconUrl} alt={a.name} className="w-14 h-14 md:w-16 md:h-16 rounded-2xl object-cover bg-muted" />
                    ) : (
                      <div className="w-14 h-14 md:w-16 md:h-16 rounded-2xl bg-secondary/30 flex items-center justify-center">
                        <ExternalLink className="w-7 h-7 md:w-8 md:h-8 text-secondary-foreground" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      {a.category && <Badge variant="secondary" className="mb-2">{a.category}</Badge>}
                      <h2 className="text-xl md:text-2xl font-extrabold leading-tight">{a.name}</h2>
                    </div>
                  </div>
                  {a.description && (
                    <p className="text-sm md:text-base text-muted-foreground">
                      {a.description}
                    </p>
                  )}
                </div>
                <CardContent className="p-6 md:p-8">
                  <p className="text-xs text-muted-foreground mb-3 break-all line-clamp-2">{a.url}</p>
                  <Button asChild size="lg" className="w-full gap-2" variant="outline">
                    <a href={a.url} target="_blank" rel="noopener noreferrer">
                      Buka Aplikasi <ExternalLink className="w-4 h-4" />
                    </a>
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>
    </SiteLayout>
  );
}

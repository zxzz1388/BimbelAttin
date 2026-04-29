import { Link } from "wouter";
import { SiteLayout } from "@/components/site-layout";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ClipboardList, ArrowRight, Sparkles } from "lucide-react";
import { motion } from "framer-motion";

export default function AplikasiPage() {
  return (
    <SiteLayout>
      <section className="container mx-auto px-4 py-16 md:py-24">
        <div className="max-w-3xl mb-12">
          <Badge variant="secondary" className="mb-4">Aplikasi</Badge>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Aplikasi belajar dari Bimbel Attin.
          </h1>
          <p className="text-lg text-muted-foreground">
            Platform try out online resmi untuk siswa Bimbel Attin Indonesia.
          </p>
        </div>

        <div className="max-w-2xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <Card className="overflow-hidden border-2 hover-elevate">
              <div className="bg-gradient-to-br from-primary to-primary/70 p-10 text-primary-foreground">
                <div className="w-16 h-16 rounded-2xl bg-white/15 backdrop-blur flex items-center justify-center mb-5">
                  <ClipboardList className="w-8 h-8" />
                </div>
                <Badge className="bg-white/20 text-white border-transparent mb-3">
                  <Sparkles className="w-3 h-3 mr-1" /> Tersedia
                </Badge>
                <h2 className="text-3xl font-bold mb-2">Try Out Online Bimbel Attin</h2>
                <p className="text-primary-foreground/85">
                  Asah kemampuan UTBK/SNBT-mu dengan paket soal terkurasi langsung dari pengajar terbaik.
                </p>
              </div>
              <CardContent className="p-8">
                <div className="grid sm:grid-cols-3 gap-4 mb-6">
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Subtes</p>
                    <p className="font-semibold">TPS, Matematika, Literasi</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Format</p>
                    <p className="font-semibold">Pilihan Ganda</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Pembahasan</p>
                    <p className="font-semibold">Tersedia</p>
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
        </div>
      </section>
    </SiteLayout>
  );
}

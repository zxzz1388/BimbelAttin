import { Link } from "wouter";
import { SiteLayout } from "@/components/site-layout";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useListTryouts } from "@workspace/api-client-react";
import { ClipboardList, Clock, FileQuestion } from "lucide-react";
import { motion } from "framer-motion";

export default function TryoutListPage() {
  const { data: tryouts = [], isLoading } = useListTryouts();

  return (
    <SiteLayout>
      <section className="container mx-auto px-4 py-16 md:py-24">
        <div className="max-w-3xl mb-10">
          <Badge variant="secondary" className="mb-4">Try Out Online</Badge>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Pilih paket try out untuk dikerjakan.
          </h1>
          <p className="text-lg text-muted-foreground">
            Latihan soal terkurasi dari pengajar Bimbel Attin. Dapatkan skor dan pembahasan langsung setelah selesai.
          </p>
        </div>

        {isLoading ? (
          <p className="text-muted-foreground">Memuat...</p>
        ) : tryouts.length === 0 ? (
          <p className="text-muted-foreground">Belum ada paket try out.</p>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tryouts.map((t, i) => (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: i * 0.05 }}
              >
                <Card className="h-full hover-elevate flex flex-col">
                  <CardContent className="p-6 flex-1 flex flex-col">
                    <div className="w-10 h-10 rounded-md bg-primary/10 text-primary flex items-center justify-center mb-4">
                      <ClipboardList className="w-5 h-5" />
                    </div>
                    {t.cat && <Badge variant="secondary" className="mb-2 self-start">{t.cat}</Badge>}
                    <h3 className="text-lg font-bold mb-1">{t.title}</h3>
                    {t.description && (
                      <p className="text-sm text-muted-foreground mb-4 flex-1">{t.description}</p>
                    )}
                    <div className="flex items-center gap-4 text-xs text-muted-foreground mb-4">
                      {t.duration != null && (
                        <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> {t.duration} menit</span>
                      )}
                      <span className="flex items-center gap-1.5"><FileQuestion className="w-3.5 h-3.5" /> {t.questionCount} soal</span>
                    </div>
                    <Button asChild className="w-full">
                      <Link href={`/tryout/${t.id}`}>Mulai</Link>
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </section>
    </SiteLayout>
  );
}

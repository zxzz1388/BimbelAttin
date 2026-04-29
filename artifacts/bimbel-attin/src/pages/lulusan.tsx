import { SiteLayout } from "@/components/site-layout";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useListGraduates } from "@workspace/api-client-react";
import { GraduationCap, Trophy } from "lucide-react";
import { motion } from "framer-motion";

export default function LulusanPage() {
  const { data: graduates = [], isLoading } = useListGraduates();

  return (
    <SiteLayout>
      <section className="container mx-auto px-4 py-16 md:py-24">
        <div className="max-w-3xl mb-10">
          <Badge variant="secondary" className="mb-4">Lulusan PTN</Badge>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Bukti nyata dari ribuan alumni.
          </h1>
          <p className="text-lg text-muted-foreground">
            Setiap tahun, Bimbel Attin mengantarkan ratusan siswa lolos ke PTN ternama Indonesia.
          </p>
        </div>

        {isLoading ? (
          <p className="text-muted-foreground">Memuat...</p>
        ) : graduates.length === 0 ? (
          <p className="text-muted-foreground">Belum ada data lulusan.</p>
        ) : (
          <div className="space-y-6">
            {graduates.map((g, i) => (
              <motion.div
                key={g.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: i * 0.08 }}
              >
                <Card className="overflow-hidden hover-elevate">
                  <div className="grid md:grid-cols-3 gap-0">
                    {g.dataUrl && (
                      <div className="aspect-video md:aspect-auto bg-muted">
                        <img src={g.dataUrl} alt={g.title} className="w-full h-full object-cover" />
                      </div>
                    )}
                    <CardContent className={`p-6 md:p-8 ${g.dataUrl ? "md:col-span-2" : "md:col-span-3"}`}>
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 rounded-md bg-primary/10 text-primary flex items-center justify-center">
                          <GraduationCap className="w-5 h-5" />
                        </div>
                        <div>
                          <Badge variant="secondary" className="mb-1">Angkatan {g.year}</Badge>
                          <h2 className="text-xl font-bold">{g.title}</h2>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 mb-4">
                        <Trophy className="w-5 h-5 text-secondary" />
                        <span className="text-3xl font-bold text-primary">{g.count}</span>
                        <span className="text-muted-foreground">siswa lolos PTN</span>
                      </div>
                      {g.caption && <p className="text-muted-foreground mb-4">{g.caption}</p>}
                      {g.universities && (
                        <div>
                          <p className="text-xs uppercase tracking-wider text-muted-foreground mb-2">PTN Tujuan</p>
                          <div className="flex flex-wrap gap-2">
                            {g.universities.split(",").map((u) => (
                              <Badge key={u.trim()} variant="outline" className="text-xs">
                                {u.trim()}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </section>
    </SiteLayout>
  );
}

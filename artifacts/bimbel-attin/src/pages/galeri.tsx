import { useState } from "react";
import { SiteLayout } from "@/components/site-layout";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useListPhotos } from "@workspace/api-client-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { motion } from "framer-motion";

const CATEGORIES = ["Semua", "KBM", "Try Out", "Workshop", "Lainnya"] as const;

export default function GaleriPage() {
  const [filter, setFilter] = useState<(typeof CATEGORIES)[number]>("Semua");
  const { data: photos = [], isLoading } = useListPhotos(
    filter === "Semua" ? undefined : { cat: filter },
  );
  const [active, setActive] = useState<typeof photos[number] | null>(null);

  return (
    <SiteLayout>
      <section className="container mx-auto px-4 py-16 md:py-24">
        <div className="max-w-3xl mb-10">
          <Badge variant="secondary" className="mb-4">Galeri Foto</Badge>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Momen-momen Bimbel Attin.</h1>
          <p className="text-lg text-muted-foreground">
            Kegiatan belajar mengajar, try out, workshop, dan keseruan lainnya di seluruh cabang.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 mb-8">
          {CATEGORIES.map((c) => (
            <Button
              key={c}
              variant={filter === c ? "default" : "outline"}
              size="sm"
              onClick={() => setFilter(c)}
            >
              {c}
            </Button>
          ))}
        </div>

        {isLoading ? (
          <p className="text-muted-foreground">Memuat...</p>
        ) : photos.length === 0 ? (
          <p className="text-muted-foreground">Belum ada foto.</p>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {photos.map((p, i) => (
              <motion.button
                key={p.id}
                type="button"
                onClick={() => setActive(p)}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, delay: i * 0.04 }}
              >
                <Card className="overflow-hidden hover-elevate group">
                  <div className="aspect-square bg-muted overflow-hidden relative">
                    {p.dataUrl ? (
                      <img
                        src={p.dataUrl}
                        alt={p.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : null}
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-3 text-white">
                      <Badge variant="secondary" className="text-[10px] mb-1">{p.cat}</Badge>
                      <p className="text-xs font-medium leading-tight line-clamp-2">{p.title}</p>
                    </div>
                  </div>
                </Card>
              </motion.button>
            ))}
          </div>
        )}

        <Dialog open={!!active} onOpenChange={(o) => !o && setActive(null)}>
          <DialogContent className="max-w-3xl p-0 overflow-hidden">
            {active && (
              <div>
                {active.dataUrl && (
                  <img src={active.dataUrl} alt={active.title} className="w-full max-h-[70vh] object-contain bg-black" />
                )}
                <div className="p-6">
                  <Badge variant="secondary" className="mb-2">{active.cat}</Badge>
                  <h3 className="text-xl font-semibold mb-1">{active.title}</h3>
                  {active.caption && <p className="text-sm text-muted-foreground">{active.caption}</p>}
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </section>
    </SiteLayout>
  );
}

import { useState, useMemo } from "react";
import { SiteLayout } from "@/components/site-layout";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useListVideos } from "@workspace/api-client-react";
import { Dialog, DialogContent, DialogTitle, DialogHeader } from "@/components/ui/dialog";
import { youtubeEmbed, youtubeThumb } from "@/lib/youtube";
import { PlayCircle } from "lucide-react";
import { motion } from "framer-motion";

export default function VideoPage() {
  const { data: videos = [], isLoading } = useListVideos();
  const [filter, setFilter] = useState<string>("Semua");
  const [active, setActive] = useState<typeof videos[number] | null>(null);

  const subjects = useMemo(() => {
    const set = new Set<string>();
    videos.forEach((v) => v.subject && set.add(v.subject));
    return ["Semua", ...Array.from(set)];
  }, [videos]);

  const filtered = filter === "Semua" ? videos : videos.filter((v) => v.subject === filter);

  return (
    <SiteLayout>
      <section className="container mx-auto px-4 py-16 md:py-24">
        <div className="max-w-3xl mb-10">
          <Badge variant="secondary" className="mb-4">Video Pembelajaran</Badge>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Belajar kapan saja, di mana saja.
          </h1>
          <p className="text-lg text-muted-foreground">
            Koleksi video pembelajaran dari pengajar Bimbel Attin untuk berbagai mata pelajaran.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 mb-8">
          {subjects.map((s) => (
            <Button
              key={s}
              variant={filter === s ? "default" : "outline"}
              size="sm"
              onClick={() => setFilter(s)}
            >
              {s}
            </Button>
          ))}
        </div>

        {isLoading ? (
          <p className="text-muted-foreground">Memuat...</p>
        ) : filtered.length === 0 ? (
          <p className="text-muted-foreground">Belum ada video.</p>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((v, i) => {
              const thumb = youtubeThumb(v.dataUrl);
              return (
                <motion.button
                  key={v.id}
                  type="button"
                  onClick={() => setActive(v)}
                  className="text-left"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: i * 0.04 }}
                >
                  <Card className="overflow-hidden hover-elevate group">
                    <div className="aspect-video bg-muted relative overflow-hidden">
                      {thumb ? (
                        <img src={thumb} alt={v.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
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
                      <div className="flex items-center gap-2 mb-2">
                        {v.subject && <Badge variant="secondary">{v.subject}</Badge>}
                        {v.level && <span className="text-xs text-muted-foreground">{v.level}</span>}
                      </div>
                      <h3 className="font-semibold leading-snug">{v.title}</h3>
                      {v.description && (
                        <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{v.description}</p>
                      )}
                    </CardContent>
                  </Card>
                </motion.button>
              );
            })}
          </div>
        )}

        <Dialog open={!!active} onOpenChange={(o) => !o && setActive(null)}>
          <DialogContent className="max-w-3xl">
            <DialogHeader>
              <DialogTitle>{active?.title}</DialogTitle>
            </DialogHeader>
            {active && (
              <div className="aspect-video w-full bg-black rounded-md overflow-hidden">
                {(() => {
                  const src = youtubeEmbed(active.dataUrl);
                  return src ? (
                    <iframe
                      src={src}
                      className="w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      title={active.title}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-white">Video tidak tersedia</div>
                  );
                })()}
              </div>
            )}
            {active?.description && (
              <p className="text-sm text-muted-foreground">{active.description}</p>
            )}
          </DialogContent>
        </Dialog>
      </section>
    </SiteLayout>
  );
}

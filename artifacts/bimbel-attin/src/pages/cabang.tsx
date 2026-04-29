import { SiteLayout } from "@/components/site-layout";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useListBranches } from "@workspace/api-client-react";
import { Clock, MapPin, Phone } from "lucide-react";
import { motion } from "framer-motion";

export default function CabangPage() {
  const { data: branches = [], isLoading } = useListBranches();

  const grouped = branches.reduce<Record<string, typeof branches>>((acc, b) => {
    const province = b.province ?? "Lainnya";
    if (!acc[province]) acc[province] = [];
    acc[province].push(b);
    return acc;
  }, {});

  return (
    <SiteLayout>
      <section className="container mx-auto px-4 py-16 md:py-24">
        <div className="max-w-3xl mb-12">
          <Badge variant="secondary" className="mb-4">Cabang</Badge>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            {branches.length || 11} cabang siap menyambutmu.
          </h1>
          <p className="text-lg text-muted-foreground">
            Tersebar di Sumatera Barat dan Bengkulu. Pilih cabang terdekat dan
            hubungi langsung melalui WhatsApp.
          </p>
        </div>

        {isLoading ? (
          <p className="text-muted-foreground">Memuat...</p>
        ) : (
          <div className="space-y-12">
            {Object.entries(grouped).map(([province, items]) => (
              <div key={province}>
                <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
                  <span className="w-1 h-8 bg-primary rounded-full" />
                  {province}
                  <Badge variant="outline" className="text-xs">{items.length} cabang</Badge>
                </h2>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {items.map((b, i) => (
                    <motion.div
                      key={b.id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: i * 0.05 }}
                    >
                      <Card className="h-full hover-elevate">
                        <CardContent className="p-6">
                          <div className="flex items-start gap-3 mb-4">
                            <div className="w-10 h-10 rounded-md bg-primary/10 text-primary flex items-center justify-center flex-shrink-0">
                              <MapPin className="w-5 h-5" />
                            </div>
                            <div>
                              <h3 className="font-bold leading-tight">{b.name}</h3>
                              <p className="text-xs text-muted-foreground mt-0.5">{b.city}</p>
                            </div>
                          </div>
                          {b.address && (
                            <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
                              {b.address}
                            </p>
                          )}
                          {b.hours && (
                            <p className="text-xs text-muted-foreground mb-3 flex items-center gap-1.5">
                              <Clock className="w-3.5 h-3.5" /> {b.hours}
                            </p>
                          )}
                          {b.phone && (
                            <a
                              href={`https://wa.me/${b.phone}?text=${encodeURIComponent(`Halo, saya ingin bertanya tentang program di ${b.name}`)}`}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-2 text-sm font-medium bg-primary text-primary-foreground px-3 py-2 rounded-md hover:bg-primary/90 transition-colors"
                            >
                              <Phone className="w-3.5 h-3.5" /> WhatsApp
                            </a>
                          )}
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </SiteLayout>
  );
}

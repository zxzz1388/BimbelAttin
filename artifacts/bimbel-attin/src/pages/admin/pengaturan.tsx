import { useEffect, useState } from "react";
import { AdminLayout } from "@/components/admin-layout";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sparkles, Tag } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const FLOATING_KEY = "bimbel-attin-floating-enabled";
const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

export default function AdminPengaturan() {
  const { toast } = useToast();
  const [floatingEnabled, setFloatingEnabled] = useState(true);
  const [promoAmount, setPromoAmount] = useState("");
  const [promoSaving, setPromoSaving] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(FLOATING_KEY);
    if (saved !== null) setFloatingEnabled(saved === "true");

    fetch(`${BASE}/api/config/floating_promo_amount`)
      .then((r) => r.json())
      .then((d) => { if (d.value) setPromoAmount(d.value); })
      .catch(() => {});
  }, []);

  const toggleFloating = (val: boolean) => {
    setFloatingEnabled(val);
    localStorage.setItem(FLOATING_KEY, String(val));
    window.dispatchEvent(new CustomEvent("bimbel-floating-change", { detail: val }));
  };

  const savePromoAmount = async () => {
    setPromoSaving(true);
    try {
      await fetch(`${BASE}/api/config/floating_promo_amount`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ value: promoAmount }),
      });
      window.dispatchEvent(new CustomEvent("bimbel-promo-change", { detail: Number(promoAmount) }));
      toast({ title: "Nominal promo disimpan" });
    } catch {
      toast({ title: "Gagal menyimpan", variant: "destructive" });
    } finally {
      setPromoSaving(false);
    }
  };

  return (
    <AdminLayout title="Pengaturan">
      <div className="max-w-xl space-y-4">

        <Card>
          <CardContent className="p-5">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0 mt-0.5">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-0.5">
                    <Label className="text-sm font-semibold cursor-pointer" htmlFor="floating-toggle">
                      Floating Promo Badge
                    </Label>
                    <Badge variant={floatingEnabled ? "default" : "secondary"} className="text-[10px]">
                      {floatingEnabled ? "Aktif" : "Nonaktif"}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground leading-snug">
                    Tampilkan karakter promo mengambang di halaman publik.
                  </p>
                </div>
              </div>
              <Switch
                id="floating-toggle"
                checked={floatingEnabled}
                onCheckedChange={toggleFloating}
                className="shrink-0 mt-1"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-start gap-3 mb-4">
              <div className="w-9 h-9 rounded-lg bg-[#d4a017]/10 text-[#d4a017] flex items-center justify-center shrink-0 mt-0.5">
                <Tag className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm font-semibold mb-0.5">Nominal Promo di Floating</p>
                <p className="text-xs text-muted-foreground leading-snug">
                  Tentukan nominal diskon yang tampil di badge floating. Kosongkan untuk menggunakan nilai tertinggi dari kode diskon aktif.
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <div className="flex items-center border rounded-md overflow-hidden flex-1">
                <span className="px-3 py-2 bg-muted text-sm font-medium border-r text-muted-foreground">Rp</span>
                <Input
                  type="number"
                  placeholder="Contoh: 500000"
                  value={promoAmount}
                  onChange={(e) => setPromoAmount(e.target.value)}
                  className="border-0 rounded-none focus-visible:ring-0"
                />
              </div>
              <Button onClick={savePromoAmount} disabled={promoSaving} size="sm">
                Simpan
              </Button>
            </div>
            {promoAmount && (
              <p className="text-xs text-muted-foreground mt-2">
                Floating akan menampilkan: <span className="font-semibold text-foreground">Rp {Number(promoAmount).toLocaleString("id-ID")}</span>
              </p>
            )}
          </CardContent>
        </Card>

        <p className="text-xs text-muted-foreground px-1">
          Toggle floating disimpan di browser ini. Nominal promo disimpan di server (berlaku di semua perangkat).
        </p>
      </div>
    </AdminLayout>
  );
}

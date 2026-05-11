import { useEffect, useState } from "react";
import { AdminLayout } from "@/components/admin-layout";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Sparkles } from "lucide-react";

const FLOATING_KEY = "bimbel-attin-floating-enabled";

export default function AdminPengaturan() {
  const [floatingEnabled, setFloatingEnabled] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem(FLOATING_KEY);
    if (saved !== null) setFloatingEnabled(saved === "true");
  }, []);

  const toggleFloating = (val: boolean) => {
    setFloatingEnabled(val);
    localStorage.setItem(FLOATING_KEY, String(val));
    // Broadcast so other tabs / components can react
    window.dispatchEvent(new CustomEvent("bimbel-floating-change", { detail: val }));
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
                    Tampilkan karakter promo mengambang di halaman publik. Badge ini menampilkan kode diskon aktif dan shortcut fitur siswa.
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

        <p className="text-xs text-muted-foreground px-1">
          Pengaturan disimpan di browser ini. Untuk efek di semua perangkat, pastikan pengaturan dilakukan di setiap browser.
        </p>
      </div>
    </AdminLayout>
  );
}

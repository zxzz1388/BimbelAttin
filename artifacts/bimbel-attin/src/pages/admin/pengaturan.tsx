import { useEffect, useState } from "react";
import { AdminLayout, useRequireAuth } from "@/components/admin-layout";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sparkles, Tag, ShieldCheck } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const FLOATING_KEY = "bimbel-attin-floating-enabled";
const AUTH_KEY = "bimbel-attin-auth";
const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

export default function AdminPengaturan() {
  const auth = useRequireAuth();
  const { toast } = useToast();
  const [floatingEnabled, setFloatingEnabled] = useState(true);
  const [promoAmount, setPromoAmount] = useState("");
  const [promoSaving, setPromoSaving] = useState(false);

  const [superUsername, setSuperUsername] = useState("");
  const [superPasswordCurrent, setSuperPasswordCurrent] = useState("");
  const [newUsername, setNewUsername] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [accountSaving, setAccountSaving] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(FLOATING_KEY);
    if (saved !== null) setFloatingEnabled(saved === "true");

    fetch(`${BASE}/api/config/floating_promo_amount`)
      .then((r) => r.json())
      .then((d) => { if (d.value) setPromoAmount(d.value); })
      .catch(() => {});

    if (auth?.role === "super") {
      Promise.all([
        fetch(`${BASE}/api/config/super_username`).then((r) => r.json()),
        fetch(`${BASE}/api/config/super_password`).then((r) => r.json()),
      ]).then(([u, p]) => {
        const uname = u.value || "admin";
        const pwd = p.value || "admin123";
        setSuperUsername(uname);
        setSuperPasswordCurrent(pwd);
        setNewUsername(uname);
        setNewPassword(pwd);
        setConfirmPassword(pwd);
      }).catch(() => {});
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auth?.role]);

  const saveSuperAccount = async () => {
    if (!newUsername.trim()) {
      toast({ title: "Username tidak boleh kosong", variant: "destructive" });
      return;
    }
    if (!newPassword.trim()) {
      toast({ title: "Password tidak boleh kosong", variant: "destructive" });
      return;
    }
    if (newPassword !== confirmPassword) {
      toast({ title: "Konfirmasi password tidak cocok", variant: "destructive" });
      return;
    }
    setAccountSaving(true);
    try {
      await Promise.all([
        fetch(`${BASE}/api/config/super_username`, {
          method: "PUT", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ value: newUsername.trim() }),
        }),
        fetch(`${BASE}/api/config/super_password`, {
          method: "PUT", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ value: newPassword }),
        }),
      ]);
      setSuperUsername(newUsername.trim());
      setSuperPasswordCurrent(newPassword);
      const stored = localStorage.getItem(AUTH_KEY);
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          parsed.username = newUsername.trim();
          localStorage.setItem(AUTH_KEY, JSON.stringify(parsed));
        } catch { /* ignore */ }
      }
      toast({ title: "Username & password superadmin berhasil diperbarui" });
    } catch {
      toast({ title: "Gagal menyimpan akun superadmin", variant: "destructive" });
    } finally {
      setAccountSaving(false);
    }
  };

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

        {auth?.role === "super" && (
          <Card>
            <CardContent className="p-5">
              <div className="flex items-start gap-3 mb-4">
                <div className="w-9 h-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0 mt-0.5">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-sm font-semibold mb-0.5">Akun Superadmin</p>
                  <p className="text-xs text-muted-foreground leading-snug">
                    Ubah username dan password login superadmin. Username saat ini: <span className="font-medium text-foreground">{superUsername || "..."}</span>
                  </p>
                </div>
              </div>
              <div className="space-y-3">
                <div>
                  <Label htmlFor="super-username" className="text-xs">Username baru</Label>
                  <Input
                    id="super-username"
                    value={newUsername}
                    onChange={(e) => setNewUsername(e.target.value)}
                    placeholder="admin"
                  />
                </div>
                <div>
                  <Label htmlFor="super-password" className="text-xs">Password baru</Label>
                  <Input
                    id="super-password"
                    type="text"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Password baru"
                  />
                </div>
                <div>
                  <Label htmlFor="super-password-confirm" className="text-xs">Konfirmasi password baru</Label>
                  <Input
                    id="super-password-confirm"
                    type="text"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Ulangi password baru"
                  />
                </div>
                <Button onClick={saveSuperAccount} disabled={accountSaving} size="sm">
                  {accountSaving ? "Menyimpan..." : "Simpan Akun Superadmin"}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        <p className="text-xs text-muted-foreground px-1">
          Toggle floating disimpan di browser ini. Nominal promo disimpan di server (berlaku di semua perangkat).
        </p>
      </div>
    </AdminLayout>
  );
}

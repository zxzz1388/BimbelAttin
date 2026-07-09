import { useState, useMemo } from "react";
import { SiteLayout } from "@/components/site-layout";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  useListBranches,
  useCreateRegistration,
  useValidateDiscount,
  getValidateDiscountQueryKey,
} from "@workspace/api-client-react";
import { CheckCircle2, MessageSquare, Tag } from "lucide-react";

const grades = [
  "Kelas 1", "Kelas 2", "Kelas 3", "Kelas 4", "Kelas 5", "Kelas 6",
  "Kelas 7", "Kelas 8", "Kelas 9", "Kelas 10", "Kelas 11", "Kelas 12", "Alumni",
];

function programsForGrade(grade: string): string[] {
  const num = Number(grade.replace(/\D/g, ""));
  if (grade === "Alumni") return ["Intensif"];
  if (num >= 1 && num <= 3) return ["Calistung"];
  if (num >= 4 && num <= 11) return ["Reguler"];
  if (num === 12) return ["Reguler", "Intensif"];
  return ["Calistung", "Reguler", "Intensif"];
}

export default function DaftarPage() {
  const { data: branches = [] } = useListBranches();
  const createRegistration = useCreateRegistration();
  const [success, setSuccess] = useState(false);
  const [waUrl, setWaUrl] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [parentPhone, setParentPhone] = useState("");
  const [email, setEmail] = useState("");
  const [school, setSchool] = useState("");
  const [grade, setGrade] = useState("");
  const [program, setProgram] = useState("");
  const [branchId, setBranchId] = useState<string>("");
  const [message, setMessage] = useState("");
  const [discCode, setDiscCode] = useState("");

  const trimmedCode = discCode.trim().toUpperCase();
  const { data: validation } = useValidateDiscount(
    { code: trimmedCode },
    {
      query: {
        enabled: trimmedCode.length >= 3,
        queryKey: getValidateDiscountQueryKey({ code: trimmedCode }),
      },
    },
  );

  const selectedBranch = useMemo(
    () => branches.find((b) => String(b.id) === branchId),
    [branches, branchId],
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBranch) return;
    createRegistration.mutate(
      {
        data: {
          name,
          phone,
          parentPhone: parentPhone || null,
          email: email || null,
          school: school || null,
          grade: grade || null,
          program,
          branch: selectedBranch.name,
          branchId: selectedBranch.id,
          message: message || null,
          discCode: validation?.valid ? trimmedCode : null,
        },
      },
      {
        onSuccess: () => {
          const text = `Halo ${selectedBranch.name},%0A%0ASaya ingin mendaftar di Bimbel Attin:%0A%0ANama: ${name}%0AHP: ${phone}%0AHP Orang Tua: ${parentPhone || "-"}%0ASekolah: ${school}%0AKelas: ${grade}%0AProgram: ${program}${
            validation?.valid ? `%0AKode Diskon: ${trimmedCode} (Rp ${(validation.pct ?? 0).toLocaleString("id-ID")})` : ""
          }%0APesan: ${encodeURIComponent(message || "-")}`;
          const url = selectedBranch.phone
            ? `https://wa.me/${selectedBranch.phone}?text=${text}`
            : null;
          setWaUrl(url);
          setSuccess(true);
        },
      },
    );
  };

  if (success) {
    return (
      <SiteLayout>
        <section className="container mx-auto px-4 py-24">
          <Card className="max-w-xl mx-auto border-2 border-primary/30">
            <CardContent className="p-10 text-center">
              <div className="w-16 h-16 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto mb-5">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h1 className="text-2xl font-bold mb-2">Pendaftaran Berhasil Dikirim!</h1>
              <p className="text-muted-foreground mb-6">
                Tim Bimbel Attin {selectedBranch?.name} akan menghubungi Anda segera.
                Lanjutkan ke WhatsApp untuk konfirmasi langsung.
              </p>
              {waUrl && (
                <Button asChild size="lg" className="gap-2">
                  <a href={waUrl} target="_blank" rel="noreferrer">
                    <MessageSquare className="w-4 h-4" /> Lanjut ke WhatsApp
                  </a>
                </Button>
              )}
              <div className="mt-6">
                <Button variant="ghost" onClick={() => { setSuccess(false); setWaUrl(null); }}>
                  Daftar lagi
                </Button>
              </div>
            </CardContent>
          </Card>
        </section>
      </SiteLayout>
    );
  }

  return (
    <SiteLayout>
      <section className="container mx-auto px-4 py-16 md:py-24 max-w-3xl">
        <Badge variant="secondary" className="mb-4">Pendaftaran</Badge>
        <h1 className="text-4xl md:text-5xl font-bold mb-3">Daftar Bimbel Attin.</h1>
        <p className="text-lg text-muted-foreground mb-10">
          Lengkapi form berikut, tim kami akan menghubungi via WhatsApp.
        </p>

        <Card>
          <CardContent className="p-6 md:p-8">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Nama Lengkap *</Label>
                  <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">No. WhatsApp Siswa *</Label>
                  <Input id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} required placeholder="08xxxxxxxxxx" />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="parentPhone">No. WhatsApp Orang Tua</Label>
                  <Input id="parentPhone" value={parentPhone} onChange={(e) => setParentPhone(e.target.value)} placeholder="08xxxxxxxxxx" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="school">Asal Sekolah</Label>
                  <Input id="school" value={school} onChange={(e) => setSchool(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Kelas</Label>
                  <Select
                    value={grade}
                    onValueChange={(g) => {
                      setGrade(g);
                      const opts = programsForGrade(g);
                      setProgram(opts.length === 1 ? opts[0] : "");
                    }}
                  >
                    <SelectTrigger><SelectValue placeholder="Pilih kelas" /></SelectTrigger>
                    <SelectContent>
                      {grades.map((g) => <SelectItem key={g} value={g}>{g}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Program *</Label>
                  <Select value={program} onValueChange={setProgram} required>
                    <SelectTrigger><SelectValue placeholder="Pilih program" /></SelectTrigger>
                    <SelectContent>
                      {(grade ? programsForGrade(grade) : ["Calistung", "Reguler", "Intensif"]).map((p) => (
                        <SelectItem key={p} value={p}>{p}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Cabang *</Label>
                <Select value={branchId} onValueChange={setBranchId} required>
                  <SelectTrigger><SelectValue placeholder="Pilih cabang terdekat" /></SelectTrigger>
                  <SelectContent>
                    {branches.map((b) => <SelectItem key={b.id} value={String(b.id)}>{b.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="discCode">Kode Diskon (opsional)</Label>
                <div className="flex gap-2">
                  <Input
                    id="discCode"
                    value={discCode}
                    onChange={(e) => setDiscCode(e.target.value.toUpperCase())}
                    placeholder="Masukkan kode promo"
                  />
                </div>
                {trimmedCode.length >= 3 && validation && (
                  <p className={`text-xs flex items-center gap-1.5 ${validation.valid ? "text-primary" : "text-destructive"}`}>
                    <Tag className="w-3.5 h-3.5" />
                    {validation.valid
                      ? `Kode valid! Diskon Rp ${(validation.pct ?? 0).toLocaleString("id-ID")} akan diterapkan.`
                      : "Kode tidak valid atau sudah tidak aktif."}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="message">Input Kelas Lengkap</Label>
                <Textarea id="message" value={message} onChange={(e) => setMessage(e.target.value)} rows={3} />
              </div>

              <Button
                type="submit"
                size="lg"
                className="w-full"
                disabled={!name || !phone || !program || !branchId || createRegistration.isPending}
              >
                {createRegistration.isPending ? "Mengirim..." : "Kirim Pendaftaran"}
              </Button>
              {createRegistration.isError && (
                <p className="text-sm text-destructive text-center">
                  Gagal mengirim pendaftaran. Coba lagi.
                </p>
              )}
            </form>
          </CardContent>
        </Card>
      </section>
    </SiteLayout>
  );
}

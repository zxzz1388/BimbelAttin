import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { AdminLayout } from "@/components/admin-layout";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { BookOpen, Clock, GraduationCap, Plus, Save, Trash2, Users } from "lucide-react";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

const PROGRAM_META: Record<string, { accent: string; accentDark: string; icon: typeof BookOpen; label: string; order: number }> = {
  calistung: { accent: "#2f9e5c", accentDark: "#237a46", icon: Users, label: "Calistung", order: 0 },
  reguler: { accent: "#c8102e", accentDark: "#a00d24", icon: BookOpen, label: "Reguler", order: 1 },
  intensif: { accent: "#d4a017", accentDark: "#b8860b", icon: GraduationCap, label: "Intensif", order: 2 },
};

function metaFor(type: string) {
  return PROGRAM_META[type] ?? { accent: "#c8102e", accentDark: "#a00d24", icon: BookOpen, label: type, order: 99 };
}

type ProgramData = {
  id: number;
  type: string;
  title: string;
  description: string;
  target?: string | null;
  duration?: string | null;
  features: string[];
};

function ProgramEditor({ program }: { program: ProgramData }) {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [title, setTitle] = useState(program.title);
  const [description, setDescription] = useState(program.description);
  const [target, setTarget] = useState(program.target ?? "");
  const [duration, setDuration] = useState(program.duration ?? "");
  const [features, setFeatures] = useState<string[]>(program.features);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    setTitle(program.title);
    setDescription(program.description);
    setTarget(program.target ?? "");
    setDuration(program.duration ?? "");
    setFeatures(program.features);
    setDirty(false);
  }, [program]);

  const meta = metaFor(program.type);
  const accentColor = meta.accent;
  const typeLabel = meta.label;
  const Icon = meta.icon;

  const mutation = useMutation({
    mutationFn: async () => {
      const res = await fetch(`${BASE}/api/programs/${program.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          target: target || null,
          duration: duration || null,
          features: features.filter((f) => f.trim()),
        }),
      });
      if (!res.ok) throw new Error("Gagal menyimpan");
      return res.json();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["programs"] });
      toast({ title: `Program ${typeLabel} berhasil disimpan` });
      setDirty(false);
    },
    onError: () => toast({ title: "Gagal menyimpan", variant: "destructive" }),
  });

  const addFeature = () => { setFeatures([...features, ""]); setDirty(true); };
  const removeFeature = (i: number) => { setFeatures(features.filter((_, idx) => idx !== i)); setDirty(true); };
  const setFeature = (i: number, v: string) => { setFeatures(features.map((f, idx) => (idx === i ? v : f))); setDirty(true); };

  return (
    <Card className={`overflow-hidden border-t-4`} style={{ borderTopColor: accentColor }}>
      <CardContent className="p-6">
        {/* Card header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: `${accentColor}20` }}>
              <Icon className="w-5 h-5" style={{ color: accentColor }} />
            </div>
            <div>
              <h2 className="font-bold text-base">Program {typeLabel}</h2>
              <p className="text-xs text-muted-foreground">Edit konten halaman publik</p>
            </div>
          </div>
          {dirty && <Badge variant="secondary" className="text-[10px]">Belum disimpan</Badge>}
        </div>

        <div className="space-y-5">
          {/* Title */}
          <div>
            <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Judul Program</Label>
            <Input
              value={title}
              onChange={(e) => { setTitle(e.target.value); setDirty(true); }}
              className="mt-1.5"
              placeholder="Nama program..."
            />
          </div>

          {/* Description */}
          <div>
            <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Deskripsi Singkat</Label>
            <Textarea
              value={description}
              onChange={(e) => { setDescription(e.target.value); setDirty(true); }}
              rows={2}
              className="mt-1.5 resize-none"
              placeholder="Tagline atau deskripsi program..."
            />
          </div>

          {/* Target + Duration side by side */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <Users className="w-3 h-3" /> Target Siswa
              </Label>
              <Input
                value={target}
                onChange={(e) => { setTarget(e.target.value); setDirty(true); }}
                className="mt-1.5"
                placeholder="Siswa Kelas 7–12 SMP/SMA"
              />
            </div>
            <div>
              <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <Clock className="w-3 h-3" /> Durasi
              </Label>
              <Input
                value={duration}
                onChange={(e) => { setDuration(e.target.value); setDirty(true); }}
                className="mt-1.5"
                placeholder="1 Semester / 1 Tahun"
              />
            </div>
          </div>

          {/* Features */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Fitur / Keunggulan
              </Label>
              <Button type="button" size="sm" variant="outline" onClick={addFeature} className="h-7 text-xs gap-1 px-2">
                <Plus className="w-3 h-3" /> Tambah
              </Button>
            </div>
            <div className="space-y-2">
              {features.map((f, i) => (
                <div key={i} className="flex gap-2 items-center">
                  <div className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: accentColor }} />
                  <Input
                    value={f}
                    onChange={(e) => setFeature(i, e.target.value)}
                    placeholder={`Fitur ${i + 1}`}
                    className="flex-1 h-8 text-sm"
                  />
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="h-8 w-8 shrink-0 text-muted-foreground hover:text-destructive"
                    onClick={() => removeFeature(i)}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              ))}
              {features.length === 0 && (
                <p className="text-sm text-muted-foreground italic py-2">
                  Belum ada fitur. Klik + Tambah untuk menambahkan.
                </p>
              )}
            </div>
          </div>

          {/* Preview */}
          <div className="rounded-xl p-4 border border-dashed border-border bg-muted/20">
            <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-3">Preview Kartu</p>
            <h3 className="font-bold text-sm mb-1">{title || "Judul Program"}</h3>
            <p className="text-xs text-muted-foreground mb-3">{description || "Deskripsi program..."}</p>
            {(target || duration) && (
              <div className="space-y-1 mb-3">
                {target && (
                  <div className="flex gap-2 items-center text-xs">
                    <Users className="w-3 h-3 text-muted-foreground" />
                    <span className="text-muted-foreground">Target:</span>
                    <span className="font-medium">{target}</span>
                  </div>
                )}
                {duration && (
                  <div className="flex gap-2 items-center text-xs">
                    <Clock className="w-3 h-3 text-muted-foreground" />
                    <span className="text-muted-foreground">Durasi:</span>
                    <span className="font-medium">{duration}</span>
                  </div>
                )}
              </div>
            )}
            <div className="space-y-1">
              {features.filter((f) => f.trim()).slice(0, 4).map((f, i) => (
                <div key={i} className="flex gap-1.5 items-center text-xs">
                  <div className="w-1 h-1 rounded-full shrink-0" style={{ background: accentColor }} />
                  <span>{f}</span>
                </div>
              ))}
              {features.filter((f) => f.trim()).length > 4 && (
                <p className="text-[10px] text-muted-foreground">+{features.filter((f) => f.trim()).length - 4} lainnya...</p>
              )}
            </div>
          </div>

          <Button
            onClick={() => mutation.mutate()}
            disabled={mutation.isPending || !dirty}
            className="w-full gap-2"
            style={dirty ? { background: `linear-gradient(135deg,${accentColor},${meta.accentDark})` } : {}}
          >
            <Save className="w-4 h-4" />
            {mutation.isPending ? "Menyimpan..." : "Simpan Perubahan"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export default function AdminProgram() {
  const { data: programs = [], isLoading } = useQuery<ProgramData[]>({
    queryKey: ["programs"],
    queryFn: async () => {
      const res = await fetch(`${BASE}/api/programs`);
      return res.json();
    },
  });

  return (
    <AdminLayout title="Edit Program">
      <div className="mb-6">
        <h1 className="text-lg font-bold">Edit Program</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Konten yang disimpan di sini akan langsung tampil di halaman publik <span className="font-mono text-xs">/program</span>.
        </p>
      </div>
      {isLoading ? (
        <div className="flex items-center gap-2 text-muted-foreground">
          <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
          <span className="text-sm">Memuat program...</span>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-6 max-w-6xl">
          {programs
            .sort((a, b) => metaFor(a.type).order - metaFor(b.type).order)
            .map((p) => <ProgramEditor key={p.id} program={p} />)}
        </div>
      )}
    </AdminLayout>
  );
}

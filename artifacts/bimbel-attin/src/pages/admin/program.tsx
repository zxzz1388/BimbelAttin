import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { AdminLayout } from "@/components/admin-layout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Plus, Trash2 } from "lucide-react";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

type ProgramData = {
  id: number;
  type: string;
  title: string;
  description: string;
  features: string[];
};

function ProgramEditor({ program }: { program: ProgramData }) {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [title, setTitle] = useState(program.title);
  const [description, setDescription] = useState(program.description);
  const [features, setFeatures] = useState<string[]>(program.features);

  useEffect(() => {
    setTitle(program.title);
    setDescription(program.description);
    setFeatures(program.features);
  }, [program]);

  const mutation = useMutation({
    mutationFn: async () => {
      const res = await fetch(`${BASE}/api/programs/${program.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description, features }),
      });
      if (!res.ok) throw new Error("Gagal menyimpan");
      return res.json();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["programs"] });
      toast({ title: "Program berhasil disimpan" });
    },
    onError: () => toast({ title: "Gagal menyimpan", variant: "destructive" }),
  });

  const addFeature = () => setFeatures([...features, ""]);
  const removeFeature = (i: number) => setFeatures(features.filter((_, idx) => idx !== i));
  const setFeature = (i: number, v: string) => setFeatures(features.map((f, idx) => (idx === i ? v : f)));

  const typeLabel = program.type === "reguler" ? "Reguler" : "Intensif";

  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center gap-2 mb-5">
          <div className="w-2 h-6 rounded-full" style={{ background: program.type === "reguler" ? "#c8102e" : "#d4a017" }} />
          <h2 className="text-lg font-bold">Program {typeLabel}</h2>
        </div>

        <div className="space-y-4">
          <div>
            <Label>Judul Program</Label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} className="mt-1" />
          </div>
          <div>
            <Label>Deskripsi</Label>
            <Textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} className="mt-1" />
          </div>
          <div>
            <div className="flex items-center justify-between mb-2">
              <Label>Fitur / Keunggulan</Label>
              <Button type="button" size="sm" variant="outline" onClick={addFeature} className="h-7 text-xs gap-1">
                <Plus className="w-3 h-3" /> Tambah
              </Button>
            </div>
            <div className="space-y-2">
              {features.map((f, i) => (
                <div key={i} className="flex gap-2 items-center">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                  <Input
                    value={f}
                    onChange={(e) => setFeature(i, e.target.value)}
                    placeholder={`Fitur ${i + 1}`}
                    className="flex-1 h-8 text-sm"
                  />
                  <Button type="button" size="icon" variant="ghost" className="h-8 w-8 shrink-0" onClick={() => removeFeature(i)}>
                    <Trash2 className="w-3.5 h-3.5 text-muted-foreground" />
                  </Button>
                </div>
              ))}
              {features.length === 0 && (
                <p className="text-sm text-muted-foreground">Belum ada fitur. Klik + Tambah untuk menambahkan.</p>
              )}
            </div>
          </div>

          <Button onClick={() => mutation.mutate()} disabled={mutation.isPending} className="w-full">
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
      <p className="text-sm text-muted-foreground mb-6">
        Edit konten program yang ditampilkan di halaman publik.
      </p>
      {isLoading ? (
        <p className="text-muted-foreground">Memuat...</p>
      ) : (
        <div className="grid md:grid-cols-2 gap-6 max-w-4xl">
          {programs.map((p) => <ProgramEditor key={p.id} program={p} />)}
        </div>
      )}
    </AdminLayout>
  );
}

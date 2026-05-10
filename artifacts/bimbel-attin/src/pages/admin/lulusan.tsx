import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { AdminLayout } from "@/components/admin-layout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { FileUpload } from "@/components/file-upload";
import {
  useListGraduates,
  useCreateGraduate,
  useUpdateGraduate,
  useDeleteGraduate,
  getListGraduatesQueryKey,
  type Graduate,
} from "@workspace/api-client-react";
import { GraduationCap, Pencil, Plus, Trash2 } from "lucide-react";

type FormState = { title: string; year: string; caption: string; count: string; universities: string; dataUrl: string; date: string };
const empty: FormState = { title: "", year: "", caption: "", count: "", universities: "", dataUrl: "", date: "" };

export default function AdminLulusan() {
  const qc = useQueryClient();
  const { data: graduates = [] } = useListGraduates();
  const createMutation = useCreateGraduate();
  const updateMutation = useUpdateGraduate();
  const deleteMutation = useDeleteGraduate();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Graduate | null>(null);
  const [form, setForm] = useState<FormState>(empty);
  const invalidate = () => qc.invalidateQueries({ queryKey: getListGraduatesQueryKey() });
  const startCreate = () => { setEditing(null); setForm(empty); setOpen(true); };
  const startEdit = (g: Graduate) => {
    setEditing(g);
    setForm({ title: g.title, year: g.year ?? "", caption: g.caption ?? "", count: g.count ?? "", universities: g.universities ?? "", dataUrl: g.dataUrl ?? "", date: g.date ?? "" });
    setOpen(true);
  };
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = { title: form.title, year: form.year || null, caption: form.caption || null, count: form.count || null, universities: form.universities || null, dataUrl: form.dataUrl || null, date: form.date || null };
    if (editing) updateMutation.mutate({ id: editing.id, data }, { onSuccess: () => { invalidate(); setOpen(false); } });
    else createMutation.mutate({ data }, { onSuccess: () => { invalidate(); setOpen(false); } });
  };
  const remove = (id: number) => { if (confirm("Hapus angkatan?")) deleteMutation.mutate({ id }, { onSuccess: invalidate }); };

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 10 }, (_, i) => String(currentYear - i));

  return (
    <AdminLayout title="Lulusan PTN">
      <div className="flex justify-end mb-4">
        <Button onClick={startCreate}><Plus className="w-4 h-4 mr-1" /> Tambah Angkatan</Button>
      </div>
      <div className="space-y-3">
        {graduates.map((g) => (
          <Card key={g.id}>
            <CardContent className="p-5 flex flex-wrap gap-4 items-start">
              {g.dataUrl ? (
                <img src={g.dataUrl} alt={g.title} className="w-32 h-24 object-cover rounded-md border" />
              ) : (
                <div className="w-32 h-24 rounded-md border bg-muted flex items-center justify-center">
                  <GraduationCap className="w-8 h-8 text-muted-foreground" />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <Badge variant="secondary" className="mb-1">Angkatan {g.year || "—"}</Badge>
                <h3 className="font-bold">{g.title}</h3>
                <p className="text-sm"><span className="font-bold text-primary">{g.count || "—"}</span> siswa lolos PTN</p>
                <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{g.universities}</p>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => startEdit(g)}><Pencil className="w-4 h-4 mr-1" />Edit</Button>
                <Button size="sm" variant="ghost" onClick={() => remove(g.id)}><Trash2 className="w-4 h-4 mr-1" />Hapus</Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editing ? "Edit Angkatan" : "Tambah Angkatan"}</DialogTitle></DialogHeader>
          <form onSubmit={submit} className="space-y-3">
            <div>
              <Label>Judul Angkatan</Label>
              <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="mis: Angkatan UTBK 2026" required />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Tahun Angkatan</Label>
                <select
                  value={form.year}
                  onChange={(e) => setForm({ ...form, year: e.target.value })}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="">Pilih tahun</option>
                  {years.map((y) => <option key={y} value={y}>{y}</option>)}
                </select>
              </div>
              <div>
                <Label>Jumlah Siswa Lolos</Label>
                <Input value={form.count} onChange={(e) => setForm({ ...form, count: e.target.value })} placeholder="mis: 120" />
              </div>
            </div>
            <div>
              <Label>Foto Angkatan</Label>
              <FileUpload
                value={form.dataUrl}
                onChange={(url) => setForm({ ...form, dataUrl: url })}
                label="Upload foto dari galeri"
                preview="image"
              />
            </div>
            <div>
              <Label>PTN yang diterima (pisahkan koma)</Label>
              <Textarea value={form.universities} onChange={(e) => setForm({ ...form, universities: e.target.value })} rows={2} placeholder="UI, UGM, ITB, UNAND, ..." />
            </div>
            <div><Label>Tanggal</Label><Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></div>
            <div><Label>Caption</Label><Textarea value={form.caption} onChange={(e) => setForm({ ...form, caption: e.target.value })} rows={2} /></div>
            <Button type="submit" className="w-full">{editing ? "Simpan" : "Tambah"}</Button>
          </form>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}

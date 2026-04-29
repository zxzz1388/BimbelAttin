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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  useListPhotos,
  useCreatePhoto,
  useUpdatePhoto,
  useDeletePhoto,
  getListPhotosQueryKey,
  type Photo,
} from "@workspace/api-client-react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { FileUpload } from "@/components/file-upload";

const CATS = ["KBM", "Try Out", "Workshop", "Lainnya"];
type FormState = { title: string; caption: string; cat: string; dataUrl: string; date: string };
const empty: FormState = { title: "", caption: "", cat: "KBM", dataUrl: "", date: "" };

export default function AdminGaleri() {
  const qc = useQueryClient();
  const { data: photos = [] } = useListPhotos();
  const createMutation = useCreatePhoto();
  const updateMutation = useUpdatePhoto();
  const deleteMutation = useDeletePhoto();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Photo | null>(null);
  const [form, setForm] = useState<FormState>(empty);

  const invalidate = () => qc.invalidateQueries({ queryKey: getListPhotosQueryKey() });
  const startCreate = () => { setEditing(null); setForm(empty); setOpen(true); };
  const startEdit = (p: Photo) => {
    setEditing(p);
    setForm({ title: p.title, caption: p.caption ?? "", cat: p.cat ?? "KBM", dataUrl: p.dataUrl ?? "", date: p.date ?? "" });
    setOpen(true);
  };
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = { title: form.title, caption: form.caption || null, cat: form.cat || null, dataUrl: form.dataUrl || null, date: form.date || null };
    if (editing) updateMutation.mutate({ id: editing.id, data }, { onSuccess: () => { invalidate(); setOpen(false); } });
    else createMutation.mutate({ data }, { onSuccess: () => { invalidate(); setOpen(false); } });
  };
  const remove = (id: number) => { if (confirm("Hapus foto?")) deleteMutation.mutate({ id }, { onSuccess: invalidate }); };

  return (
    <AdminLayout title="Galeri">
      <div className="flex justify-end mb-4"><Button onClick={startCreate}><Plus className="w-4 h-4 mr-1" /> Tambah Foto</Button></div>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
        {photos.map((p) => (
          <Card key={p.id}>
            <div className="aspect-square bg-muted overflow-hidden">
              {p.dataUrl && <img src={p.dataUrl} alt={p.title} className="w-full h-full object-cover" />}
            </div>
            <CardContent className="p-4">
              <Badge variant="secondary" className="mb-1.5 text-[10px]">{p.cat}</Badge>
              <h3 className="font-semibold text-sm leading-tight mb-2 line-clamp-2">{p.title}</h3>
              <div className="flex gap-1">
                <Button size="icon" variant="outline" onClick={() => startEdit(p)}><Pencil className="w-3.5 h-3.5" /></Button>
                <Button size="icon" variant="ghost" onClick={() => remove(p.id)}><Trash2 className="w-3.5 h-3.5" /></Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? "Edit Foto" : "Tambah Foto"}</DialogTitle></DialogHeader>
          <form onSubmit={submit} className="space-y-3">
            <div><Label>Judul</Label><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required /></div>
            <div><Label>Kategori</Label>
              <Select value={form.cat} onValueChange={(v) => setForm({ ...form, cat: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{CATS.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div>
              <Label>Foto</Label>
              <FileUpload
                value={form.dataUrl}
                onChange={(url) => setForm({ ...form, dataUrl: url })}
                accept="image/*"
                label="Pilih foto dari galeri"
              />
              <Input
                className="mt-2"
                value={form.dataUrl}
                onChange={(e) => setForm({ ...form, dataUrl: e.target.value })}
                placeholder="atau tempel URL gambar"
              />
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

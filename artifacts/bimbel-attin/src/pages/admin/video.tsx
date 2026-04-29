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
import {
  useListVideos,
  useCreateVideo,
  useUpdateVideo,
  useDeleteVideo,
  getListVideosQueryKey,
  type Video,
} from "@workspace/api-client-react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { FileUpload } from "@/components/file-upload";

type FormState = { title: string; subject: string; level: string; description: string; dataUrl: string; date: string };
const empty: FormState = { title: "", subject: "", level: "", description: "", dataUrl: "", date: "" };

export default function AdminVideo() {
  const qc = useQueryClient();
  const { data: videos = [] } = useListVideos();
  const createMutation = useCreateVideo();
  const updateMutation = useUpdateVideo();
  const deleteMutation = useDeleteVideo();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Video | null>(null);
  const [form, setForm] = useState<FormState>(empty);

  const invalidate = () => qc.invalidateQueries({ queryKey: getListVideosQueryKey() });
  const startCreate = () => { setEditing(null); setForm(empty); setOpen(true); };
  const startEdit = (v: Video) => {
    setEditing(v);
    setForm({ title: v.title, subject: v.subject ?? "", level: v.level ?? "", description: v.description ?? "", dataUrl: v.dataUrl ?? "", date: v.date ?? "" });
    setOpen(true);
  };
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = { title: form.title, subject: form.subject || null, level: form.level || null, description: form.description || null, dataUrl: form.dataUrl || null, date: form.date || null };
    if (editing) updateMutation.mutate({ id: editing.id, data }, { onSuccess: () => { invalidate(); setOpen(false); } });
    else createMutation.mutate({ data }, { onSuccess: () => { invalidate(); setOpen(false); } });
  };
  const remove = (id: number) => { if (confirm("Hapus video?")) deleteMutation.mutate({ id }, { onSuccess: invalidate }); };

  return (
    <AdminLayout title="Video">
      <div className="flex justify-end mb-4"><Button onClick={startCreate}><Plus className="w-4 h-4 mr-1" /> Tambah Video</Button></div>
      <div className="grid md:grid-cols-2 gap-3">
        {videos.map((v) => (
          <Card key={v.id}>
            <CardContent className="p-5">
              <div className="flex items-start gap-2 mb-2 flex-wrap">
                {v.subject && <Badge variant="secondary">{v.subject}</Badge>}
                {v.level && <Badge variant="outline">{v.level}</Badge>}
              </div>
              <h3 className="font-bold mb-1">{v.title}</h3>
              {v.description && <p className="text-sm text-muted-foreground mb-2 line-clamp-2">{v.description}</p>}
              <p className="text-xs text-muted-foreground mb-3 break-all">{v.dataUrl}</p>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => startEdit(v)}><Pencil className="w-4 h-4 mr-1" />Edit</Button>
                <Button size="sm" variant="ghost" onClick={() => remove(v.id)}><Trash2 className="w-4 h-4 mr-1" />Hapus</Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? "Edit Video" : "Tambah Video"}</DialogTitle></DialogHeader>
          <form onSubmit={submit} className="space-y-3">
            <div><Label>Judul</Label><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Mata Pelajaran</Label><Input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} /></div>
              <div><Label>Tingkat</Label><Input value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })} /></div>
            </div>
            <div>
              <Label>URL YouTube atau file video</Label>
              <Input value={form.dataUrl} onChange={(e) => setForm({ ...form, dataUrl: e.target.value })} placeholder="https://youtube.com/watch?v=..." />
              <div className="mt-2">
                <FileUpload
                  value={form.dataUrl.startsWith("/api/storage/") ? form.dataUrl : ""}
                  onChange={(url) => setForm({ ...form, dataUrl: url })}
                  accept="video/*"
                  label="Pilih video dari galeri"
                  preview="none"
                />
              </div>
            </div>
            <div><Label>Tanggal</Label><Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></div>
            <div><Label>Deskripsi</Label><Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} /></div>
            <Button type="submit" className="w-full">{editing ? "Simpan" : "Tambah"}</Button>
          </form>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}

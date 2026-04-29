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
  useListApps,
  useCreateApp,
  useUpdateApp,
  useDeleteApp,
  getListAppsQueryKey,
  type App,
} from "@workspace/api-client-react";
import { Pencil, Plus, Trash2, ExternalLink } from "lucide-react";
import { FileUpload } from "@/components/file-upload";

type FormState = { name: string; description: string; url: string; iconUrl: string; category: string };
const empty: FormState = { name: "", description: "", url: "", iconUrl: "", category: "" };

export default function AdminApps() {
  const qc = useQueryClient();
  const { data: apps = [] } = useListApps();
  const createMutation = useCreateApp();
  const updateMutation = useUpdateApp();
  const deleteMutation = useDeleteApp();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<App | null>(null);
  const [form, setForm] = useState<FormState>(empty);

  const invalidate = () => qc.invalidateQueries({ queryKey: getListAppsQueryKey() });
  const startCreate = () => { setEditing(null); setForm(empty); setOpen(true); };
  const startEdit = (a: App) => {
    setEditing(a);
    setForm({
      name: a.name,
      description: a.description ?? "",
      url: a.url,
      iconUrl: a.iconUrl ?? "",
      category: a.category ?? "",
    });
    setOpen(true);
  };
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      name: form.name,
      description: form.description || null,
      url: form.url,
      iconUrl: form.iconUrl || null,
      category: form.category || null,
    };
    if (editing) updateMutation.mutate({ id: editing.id, data }, { onSuccess: () => { invalidate(); setOpen(false); } });
    else createMutation.mutate({ data }, { onSuccess: () => { invalidate(); setOpen(false); } });
  };
  const remove = (id: number) => { if (confirm("Hapus aplikasi?")) deleteMutation.mutate({ id }, { onSuccess: invalidate }); };

  return (
    <AdminLayout title="Aplikasi">
      <div className="flex justify-end mb-4">
        <Button onClick={startCreate}><Plus className="w-4 h-4 mr-1" /> Tambah Aplikasi</Button>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {apps.map((a) => (
          <Card key={a.id}>
            <CardContent className="p-5">
              <div className="flex items-start gap-3 mb-3">
                {a.iconUrl ? (
                  <img src={a.iconUrl} alt={a.name} className="w-12 h-12 rounded-lg object-cover bg-muted" />
                ) : (
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                    <ExternalLink className="w-5 h-5 text-primary" />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <h3 className="font-bold leading-tight truncate">{a.name}</h3>
                  {a.category && <Badge variant="secondary" className="mt-1 text-[10px]">{a.category}</Badge>}
                </div>
              </div>
              {a.description && <p className="text-sm text-muted-foreground mb-2 line-clamp-2">{a.description}</p>}
              <p className="text-xs text-muted-foreground mb-3 break-all">{a.url}</p>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => startEdit(a)}><Pencil className="w-4 h-4 mr-1" />Edit</Button>
                <Button size="sm" variant="ghost" onClick={() => remove(a.id)}><Trash2 className="w-4 h-4 mr-1" />Hapus</Button>
              </div>
            </CardContent>
          </Card>
        ))}
        {apps.length === 0 && (
          <Card className="sm:col-span-2 lg:col-span-3">
            <CardContent className="p-10 text-center text-muted-foreground">
              Belum ada aplikasi. Klik "Tambah Aplikasi" untuk membuat yang pertama.
            </CardContent>
          </Card>
        )}
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editing ? "Edit Aplikasi" : "Tambah Aplikasi"}</DialogTitle></DialogHeader>
          <form onSubmit={submit} className="space-y-3">
            <div><Label>Nama Aplikasi</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
            <div><Label>Kategori</Label><Input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="Try Out, E-Learning, dll" /></div>
            <div><Label>URL Aplikasi</Label><Input type="url" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} placeholder="https://..." required /></div>
            <div>
              <Label>Ikon Aplikasi</Label>
              <FileUpload
                value={form.iconUrl}
                onChange={(url) => setForm({ ...form, iconUrl: url })}
                accept="image/*"
                label="Pilih ikon dari galeri"
              />
              <Input
                className="mt-2"
                value={form.iconUrl}
                onChange={(e) => setForm({ ...form, iconUrl: e.target.value })}
                placeholder="atau tempel URL ikon"
              />
            </div>
            <div><Label>Deskripsi</Label><Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} /></div>
            <Button type="submit" className="w-full" disabled={createMutation.isPending || updateMutation.isPending}>
              {editing ? "Simpan" : "Tambah"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}

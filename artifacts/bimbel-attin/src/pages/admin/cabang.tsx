import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { AdminLayout } from "@/components/admin-layout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  useListBranches,
  useCreateBranch,
  useUpdateBranch,
  useDeleteBranch,
  getListBranchesQueryKey,
  type Branch,
} from "@workspace/api-client-react";
import { Pencil, Plus, Trash2 } from "lucide-react";

type FormState = {
  name: string;
  city: string;
  address: string;
  phone: string;
  province: string;
  hours: string;
  username: string;
  password: string;
};

const empty: FormState = { name: "", city: "", address: "", phone: "", province: "", hours: "", username: "", password: "" };

export default function AdminCabang() {
  const qc = useQueryClient();
  const { data: branches = [] } = useListBranches();
  const createMutation = useCreateBranch();
  const updateMutation = useUpdateBranch();
  const deleteMutation = useDeleteBranch();

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Branch | null>(null);
  const [form, setForm] = useState<FormState>(empty);

  const invalidate = () => qc.invalidateQueries({ queryKey: getListBranchesQueryKey() });

  const startCreate = () => { setEditing(null); setForm(empty); setOpen(true); };
  const startEdit = (b: Branch) => {
    setEditing(b);
    setForm({
      name: b.name, city: b.city ?? "", address: b.address ?? "", phone: b.phone ?? "",
      province: b.province ?? "", hours: b.hours ?? "",
      username: b.username ?? "", password: "",
    });
    setOpen(true);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const base = {
      name: form.name,
      city: form.city || null,
      address: form.address || null,
      phone: form.phone || null,
      province: form.province || null,
      hours: form.hours || null,
      username: form.username || null,
    };
    if (editing) {
      const data = form.password ? { ...base, password: form.password } : base;
      updateMutation.mutate({ id: editing.id, data }, { onSuccess: () => { invalidate(); setOpen(false); } });
    } else {
      createMutation.mutate({ data: { ...base, password: form.password || null } }, { onSuccess: () => { invalidate(); setOpen(false); } });
    }
  };

  const remove = (id: number) => {
    if (confirm("Hapus cabang?")) deleteMutation.mutate({ id }, { onSuccess: invalidate });
  };

  return (
    <AdminLayout title="Cabang">
      <div className="flex justify-end mb-4">
        <Button onClick={startCreate}><Plus className="w-4 h-4 mr-1" /> Tambah Cabang</Button>
      </div>
      <div className="grid md:grid-cols-2 gap-3">
        {branches.map((b) => (
          <Card key={b.id}>
            <CardContent className="p-5">
              <h3 className="font-bold mb-1">{b.name}</h3>
              <p className="text-xs text-muted-foreground mb-2">{b.city} · {b.province}</p>
              <p className="text-sm text-muted-foreground mb-3">{b.address}</p>
              <div className="text-xs text-muted-foreground space-y-1 mb-3">
                <p>Telp: {b.phone ?? "—"}</p>
                <p>Jam: {b.hours ?? "—"}</p>
                <p>Login: <code className="px-1.5 py-0.5 bg-muted rounded">{b.username ?? "—"}</code></p>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => startEdit(b)}><Pencil className="w-4 h-4 mr-1" />Edit</Button>
                <Button size="sm" variant="ghost" onClick={() => remove(b.id)}><Trash2 className="w-4 h-4 mr-1" />Hapus</Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>{editing ? "Edit Cabang" : "Tambah Cabang"}</DialogTitle></DialogHeader>
          <form onSubmit={submit} className="space-y-3">
            <div><Label>Nama Cabang</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Kota</Label><Input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} /></div>
              <div><Label>Provinsi</Label><Input value={form.province} onChange={(e) => setForm({ ...form, province: e.target.value })} /></div>
            </div>
            <div><Label>Alamat</Label><Textarea value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} rows={2} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Telepon (62...)</Label><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
              <div><Label>Jam Operasional</Label><Input value={form.hours} onChange={(e) => setForm({ ...form, hours: e.target.value })} /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Username Admin</Label><Input value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} /></div>
              <div><Label>Password{editing ? " (kosong = tidak ubah)" : ""}</Label><Input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></div>
            </div>
            <Button type="submit" className="w-full">{editing ? "Simpan" : "Tambah"}</Button>
          </form>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}

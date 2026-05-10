import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { AdminLayout, useRequireAuth } from "@/components/admin-layout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  useListBranches,
  useCreateBranch,
  useUpdateBranch,
  useDeleteBranch,
  getListBranchesQueryKey,
  type Branch,
} from "@workspace/api-client-react";
import { Eye, EyeOff, KeyRound, Pencil, Plus, Trash2, Users } from "lucide-react";

type FormState = {
  name: string; city: string; address: string; phone: string;
  province: string; hours: string; username: string; password: string;
};
const empty: FormState = { name: "", city: "", address: "", phone: "", province: "", hours: "", username: "", password: "" };

type Credentials = {
  branches: { id: number; name: string; city: string | null; username: string | null; password: string | null }[];
  marketing: { id: number; name: string; username: string; password: string; discCode: string | null }[];
};

export default function AdminCabang() {
  const auth = useRequireAuth();
  const isSuperAdmin = auth?.role === "super";
  const qc = useQueryClient();
  const { data: branches = [] } = useListBranches();
  const createMutation = useCreateBranch();
  const updateMutation = useUpdateBranch();
  const deleteMutation = useDeleteBranch();

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Branch | null>(null);
  const [form, setForm] = useState<FormState>(empty);
  const [showPassModal, setShowPassModal] = useState(false);
  const [credentials, setCredentials] = useState<Credentials | null>(null);
  const [showPassIds, setShowPassIds] = useState<Set<string>>(new Set());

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

  const loadCredentials = async () => {
    try {
      const res = await fetch("/api/admin/credentials");
      const data = await res.json() as Credentials;
      setCredentials(data);
      setShowPassModal(true);
    } catch { /* ignore */ }
  };

  const toggleShow = (key: string) => {
    setShowPassIds((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key); else next.add(key);
      return next;
    });
  };

  return (
    <AdminLayout title="Cabang">
      <div className="flex gap-2 justify-end mb-4">
        {isSuperAdmin && (
          <Button variant="outline" onClick={loadCredentials}>
            <KeyRound className="w-4 h-4 mr-1" /> Lihat Kredensial
          </Button>
        )}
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
                {isSuperAdmin && (
                  <Button size="sm" variant="ghost" onClick={() => remove(b.id)}><Trash2 className="w-4 h-4 mr-1" />Hapus</Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Edit/Create Dialog */}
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
              <div>
                <Label>Password{editing ? " (kosong = tidak ubah)" : ""}</Label>
                <Input type="text" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder={editing ? "••••••••" : "Buat password"} />
              </div>
            </div>
            <Button type="submit" className="w-full" disabled={createMutation.isPending || updateMutation.isPending}>
              {editing ? "Simpan Perubahan" : "Tambah Cabang"}
            </Button>
            {(createMutation.isError || updateMutation.isError) && (
              <p className="text-sm text-destructive text-center">Gagal menyimpan. Periksa data dan coba lagi.</p>
            )}
          </form>
        </DialogContent>
      </Dialog>

      {/* Credentials Modal (super admin only) */}
      <Dialog open={showPassModal} onOpenChange={setShowPassModal}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <KeyRound className="w-5 h-5 text-primary" /> Kredensial Login
            </DialogTitle>
          </DialogHeader>
          {credentials && (
            <div className="space-y-5">
              {/* Branches */}
              <div>
                <h3 className="font-bold text-sm uppercase tracking-wider text-muted-foreground mb-2 flex items-center gap-2">
                  <Users className="w-4 h-4" /> Admin Cabang ({credentials.branches.length})
                </h3>
                <div className="space-y-2">
                  {credentials.branches.map((b) => (
                    <div key={b.id} className="flex items-center justify-between gap-3 bg-muted/50 rounded-lg px-3 py-2">
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold truncate">{b.name}</p>
                        <p className="text-[10px] text-muted-foreground">{b.city}</p>
                      </div>
                      <div className="flex items-center gap-3 text-sm shrink-0">
                        <code className="bg-background px-2 py-0.5 rounded text-xs">{b.username ?? "—"}</code>
                        <div className="flex items-center gap-1">
                          <code className="bg-background px-2 py-0.5 rounded text-xs min-w-[72px] text-center">
                            {showPassIds.has(`b-${b.id}`) ? (b.password ?? "—") : "••••••••"}
                          </code>
                          <button onClick={() => toggleShow(`b-${b.id}`)} className="text-muted-foreground hover:text-foreground transition-colors">
                            {showPassIds.has(`b-${b.id}`) ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Marketing */}
              <div>
                <h3 className="font-bold text-sm uppercase tracking-wider text-muted-foreground mb-2 flex items-center gap-2">
                  <Users className="w-4 h-4" /> Tim Marketing ({credentials.marketing.length})
                </h3>
                <div className="space-y-2">
                  {credentials.marketing.map((m) => (
                    <div key={m.id} className="flex items-center justify-between gap-3 bg-muted/50 rounded-lg px-3 py-2">
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold truncate">{m.name}</p>
                        {m.discCode && <Badge variant="secondary" className="text-[10px] h-4 px-1 mt-0.5">{m.discCode}</Badge>}
                      </div>
                      <div className="flex items-center gap-3 text-sm shrink-0">
                        <code className="bg-background px-2 py-0.5 rounded text-xs">{m.username}</code>
                        <div className="flex items-center gap-1">
                          <code className="bg-background px-2 py-0.5 rounded text-xs min-w-[72px] text-center">
                            {showPassIds.has(`m-${m.id}`) ? m.password : "••••••••"}
                          </code>
                          <button onClick={() => toggleShow(`m-${m.id}`)} className="text-muted-foreground hover:text-foreground transition-colors">
                            {showPassIds.has(`m-${m.id}`) ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}

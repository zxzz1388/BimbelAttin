import { useState } from "react";
import { AdminLayout } from "@/components/admin-layout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Eye, EyeOff, Pencil, Plus, Trash2, Users } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

type MarketingAccount = {
  id: number;
  name: string;
  username: string;
  password: string;
  discCode: string;
};

type FormState = { name: string; username: string; password: string; discCode: string };
const empty: FormState = { name: "", username: "", password: "", discCode: "" };

const MK_KEY = ["admin-marketing"];

function useMarketingAccounts() {
  return useQuery<MarketingAccount[]>({
    queryKey: MK_KEY,
    queryFn: async () => {
      const res = await fetch("/api/admin/marketing");
      if (!res.ok) throw new Error("Gagal memuat");
      return res.json() as Promise<MarketingAccount[]>;
    },
  });
}

function useCreateMarketing() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: FormState) => {
      const res = await fetch("/api/admin/marketing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Gagal");
      return res.json();
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: MK_KEY }),
  });
}

function useUpdateMarketing() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<FormState> }) => {
      const res = await fetch(`/api/admin/marketing/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Gagal");
      return res.json();
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: MK_KEY }),
  });
}

function useDeleteMarketing() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await fetch(`/api/admin/marketing/${id}`, { method: "DELETE" });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: MK_KEY }),
  });
}

export default function AdminMarketing() {
  const { data: accounts = [] } = useMarketingAccounts();
  const createMutation = useCreateMarketing();
  const updateMutation = useUpdateMarketing();
  const deleteMutation = useDeleteMarketing();

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<MarketingAccount | null>(null);
  const [form, setForm] = useState<FormState>(empty);
  const [showPass, setShowPass] = useState(false);
  const [visibleIds, setVisibleIds] = useState<Set<number>>(new Set());

  const startCreate = () => { setEditing(null); setForm(empty); setShowPass(false); setOpen(true); };
  const startEdit = (a: MarketingAccount) => {
    setEditing(a);
    setForm({ name: a.name, username: a.username, password: "", discCode: a.discCode });
    setShowPass(false);
    setOpen(true);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editing) {
      const data: Partial<FormState> = {
        name: form.name, username: form.username, discCode: form.discCode,
      };
      if (form.password) data.password = form.password;
      updateMutation.mutate({ id: editing.id, data }, { onSuccess: () => setOpen(false) });
    } else {
      createMutation.mutate(form, { onSuccess: () => setOpen(false) });
    }
  };

  const remove = (id: number) => {
    if (confirm("Hapus akun marketing?")) deleteMutation.mutate(id);
  };

  const toggleVisible = (id: number) => {
    setVisibleIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  return (
    <AdminLayout title="Tim Marketing">
      <div className="flex justify-end mb-4">
        <Button onClick={startCreate}><Plus className="w-4 h-4 mr-1" /> Tambah Akun</Button>
      </div>

      {accounts.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground">
          <Users className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <p>Belum ada akun marketing.</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
          {accounts.map((a) => (
            <Card key={a.id}>
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <h3 className="font-bold">{a.name}</h3>
                  <Badge variant="outline" className="text-[10px] font-mono">{a.discCode}</Badge>
                </div>
                <div className="space-y-1 text-sm text-muted-foreground mb-4">
                  <p>Username: <code className="bg-muted px-1.5 py-0.5 rounded text-foreground">{a.username}</code></p>
                  <div className="flex items-center gap-2">
                    <span>Password:</span>
                    <code className="bg-muted px-1.5 py-0.5 rounded text-foreground">
                      {visibleIds.has(a.id) ? a.password : "••••••••"}
                    </code>
                    <button onClick={() => toggleVisible(a.id)} className="text-muted-foreground hover:text-foreground">
                      {visibleIds.has(a.id) ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => startEdit(a)}>
                    <Pencil className="w-4 h-4 mr-1" /> Edit
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => remove(a.id)}>
                    <Trash2 className="w-4 h-4 mr-1" /> Hapus
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Akun Marketing" : "Tambah Akun Marketing"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={submit} className="space-y-3">
            <div>
              <Label>Nama</Label>
              <Input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="mis: Tim Marketing A"
                required
              />
            </div>
            <div>
              <Label>Username</Label>
              <Input
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                placeholder="mis: marketing1"
                required
              />
            </div>
            <div>
              <Label>Password{editing ? " (kosong = tidak ubah)" : ""}</Label>
              <div className="relative">
                <Input
                  type={showPass ? "text" : "password"}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder={editing ? "••••••••" : "Buat password"}
                  required={!editing}
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <div>
              <Label>Kode Diskon</Label>
              <Input
                value={form.discCode}
                onChange={(e) => setForm({ ...form, discCode: e.target.value.toUpperCase() })}
                placeholder="mis: MARKETING10"
                required
              />
              <p className="text-xs text-muted-foreground mt-1">
                Kode ini digunakan akun marketing untuk login dan melihat pendaftaran.
              </p>
            </div>
            <Button
              type="submit"
              className="w-full"
              disabled={createMutation.isPending || updateMutation.isPending}
            >
              {editing ? "Simpan Perubahan" : "Tambah Akun"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}

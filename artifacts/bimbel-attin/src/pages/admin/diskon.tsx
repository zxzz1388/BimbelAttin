import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { AdminLayout } from "@/components/admin-layout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  useListDiscounts,
  useCreateDiscount,
  useUpdateDiscount,
  useDeleteDiscount,
  getListDiscountsQueryKey,
  type Discount,
} from "@workspace/api-client-react";
import { Pencil, Plus, Trash2 } from "lucide-react";

type FormState = { code: string; pct: number; description: string; active: boolean };
const empty: FormState = { code: "", pct: 10, description: "", active: true };

export default function AdminDiskon() {
  const qc = useQueryClient();
  const { data: discounts = [] } = useListDiscounts();
  const createMutation = useCreateDiscount();
  const updateMutation = useUpdateDiscount();
  const deleteMutation = useDeleteDiscount();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Discount | null>(null);
  const [form, setForm] = useState<FormState>(empty);

  const invalidate = () => qc.invalidateQueries({ queryKey: getListDiscountsQueryKey() });
  const startCreate = () => { setEditing(null); setForm(empty); setOpen(true); };
  const startEdit = (d: Discount) => {
    setEditing(d);
    setForm({ code: d.code, pct: d.pct, description: d.description ?? "", active: d.active });
    setOpen(true);
  };
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = { code: form.code.toUpperCase(), pct: form.pct, description: form.description || null, active: form.active };
    if (editing) updateMutation.mutate({ id: editing.id, data }, { onSuccess: () => { invalidate(); setOpen(false); } });
    else createMutation.mutate({ data }, { onSuccess: () => { invalidate(); setOpen(false); } });
  };
  const remove = (id: number) => { if (confirm("Hapus kode diskon?")) deleteMutation.mutate({ id }, { onSuccess: invalidate }); };

  return (
    <AdminLayout title="Diskon">
      <div className="flex justify-end mb-4"><Button onClick={startCreate}><Plus className="w-4 h-4 mr-1" /> Tambah Kode</Button></div>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
        {discounts.map((d) => (
          <Card key={d.id}>
            <CardContent className="p-5">
              <div className="flex items-start justify-between mb-3">
                <code className="text-lg font-bold tracking-wider">{d.code}</code>
                <Badge variant={d.active ? "default" : "secondary"}>{d.active ? "Aktif" : "Nonaktif"}</Badge>
              </div>
              <div className="text-3xl font-bold text-primary mb-2">{d.pct}%</div>
              {d.description && <p className="text-sm text-muted-foreground mb-2">{d.description}</p>}
              <p className="text-xs text-muted-foreground mb-3">Dipakai: {d.used} kali</p>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => startEdit(d)}><Pencil className="w-4 h-4 mr-1" />Edit</Button>
                <Button size="sm" variant="ghost" onClick={() => remove(d.id)}><Trash2 className="w-4 h-4 mr-1" />Hapus</Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? "Edit Diskon" : "Tambah Diskon"}</DialogTitle></DialogHeader>
          <form onSubmit={submit} className="space-y-3">
            <div><Label>Kode</Label><Input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} required /></div>
            <div><Label>Persentase (%)</Label><Input type="number" min={1} max={100} value={form.pct} onChange={(e) => setForm({ ...form, pct: Number(e.target.value) })} required /></div>
            <div><Label>Deskripsi</Label><Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
            <div className="flex items-center gap-3">
              <Switch checked={form.active} onCheckedChange={(v) => setForm({ ...form, active: v })} />
              <Label>{form.active ? "Aktif" : "Nonaktif"}</Label>
            </div>
            <Button type="submit" className="w-full">{editing ? "Simpan" : "Tambah"}</Button>
          </form>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}

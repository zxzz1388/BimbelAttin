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
import { Pencil, Plus, Tag, Trash2 } from "lucide-react";

function formatRp(val: number) {
  return "Rp " + val.toLocaleString("id-ID");
}

type FormState = { code: string; pct: number; description: string; active: boolean };
const empty: FormState = { code: "", pct: 50000, description: "", active: true };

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
    <AdminLayout title="Diskon / Voucer">
      <div className="flex justify-end mb-4">
        <Button onClick={startCreate}><Plus className="w-4 h-4 mr-1" /> Tambah Kode</Button>
      </div>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
        {discounts.map((d) => (
          <Card key={d.id}>
            <CardContent className="p-5">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Tag className="w-4 h-4 text-secondary" />
                  <code className="text-lg font-bold tracking-wider">{d.code}</code>
                </div>
                <Badge variant={d.active ? "default" : "secondary"}>{d.active ? "Aktif" : "Nonaktif"}</Badge>
              </div>
              <div className="text-2xl font-bold text-primary mb-2">{formatRp(d.pct)}</div>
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
            <div>
              <Label>Kode Voucer</Label>
              <Input
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                placeholder="mis: MARKETING10"
                required
              />
            </div>
            <div>
              <Label>Nominal Diskon (Rp)</Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm font-medium">Rp</span>
                <Input
                  type="number"
                  min={0}
                  step={1000}
                  className="pl-10"
                  value={form.pct}
                  onChange={(e) => setForm({ ...form, pct: Number(e.target.value) })}
                  placeholder="50000"
                  required
                />
              </div>
              <p className="text-xs text-muted-foreground mt-1">Tampil: {formatRp(form.pct || 0)}</p>
            </div>
            <div>
              <Label>Deskripsi</Label>
              <Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Keterangan voucer (opsional)" />
            </div>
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

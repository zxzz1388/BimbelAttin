import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { AdminLayout, useRequireAuth } from "@/components/admin-layout";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { useListBranches } from "@workspace/api-client-react";
import { ChevronDown, ChevronUp, Download, MessageSquare, Plus, Search, Wallet } from "lucide-react";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

type PaymentRow = {
  id: number;
  registrationId: number;
  invoiceNo: string;
  programCost: number;
  voucherCode?: string;
  voucherName?: string;
  voucherAmount: number;
  totalPaid: number;
  dueDate?: string;
  paymentMethod?: string;
  notes?: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  regName?: string;
  regPhone?: string;
  regEmail?: string;
  regSchool?: string;
  regGrade?: string;
  regProgram?: string;
  regBranch?: string;
  regBranchId?: number;
  regDiscPct?: number;
};

function formatRp(n: number) {
  return "Rp " + n.toLocaleString("id-ID");
}

function statusBadge(s: string) {
  if (s === "Lunas") return <Badge className="bg-green-600 text-white hover:bg-green-700">Lunas</Badge>;
  if (s === "Menunggak") return <Badge variant="destructive">Menunggak</Badge>;
  return <Badge variant="secondary">Cicilan</Badge>;
}

function formatDue(d?: string) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
}

function buildWaMsg(name: string, remaining: number) {
  const rp = formatRp(remaining);
  return `Halo ${name} silahkan melakukan pembayaran biaya bimbel ${rp} pada jadwal yang telah ditentukan, terimakasih (attin bimbel)`;
}

function buildWaUrl(phone: string, msg: string) {
  const clean = phone.replace(/\D/g, "").replace(/^0/, "62");
  return `https://wa.me/${clean}?text=${encodeURIComponent(msg)}`;
}

export default function AdminPembayaran() {
  const auth = useRequireAuth();
  const qc = useQueryClient();
  const { toast } = useToast();
  const { data: branches = [] } = useListBranches();

  const [filterBranch, setFilterBranch] = useState("all");
  const [filterProgram, setFilterProgram] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState<number | null>(null);

  const [modalType, setModalType] = useState<"buat" | "cicilan" | null>(null);
  const [selectedPayment, setSelectedPayment] = useState<PaymentRow | null>(null);

  const [buatForm, setBuatForm] = useState({ programCost: "", dueDate: "", notes: "" });
  const [cicilanForm, setCicilanForm] = useState({ amount: "", method: "Transfer", notes: "", date: "" });

  const { data: payments = [], isLoading } = useQuery<PaymentRow[]>({
    queryKey: ["payments", filterBranch, filterProgram, filterStatus],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filterBranch !== "all") params.set("branchId", filterBranch);
      if (filterProgram !== "all") params.set("program", filterProgram);
      if (filterStatus !== "all") params.set("status", filterStatus);
      const res = await fetch(`${BASE}/api/payments?${params}`);
      return res.json();
    },
  });

  const createMutation = useMutation({
    mutationFn: async (body: Record<string, unknown>) => {
      const res = await fetch(`${BASE}/api/payments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error("Gagal membuat tagihan");
      return res.json();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["payments"] });
      toast({ title: "Tagihan dibuat" });
      setModalType(null);
      setBuatForm({ programCost: "", dueDate: "", notes: "" });
    },
    onError: () => toast({ title: "Gagal membuat tagihan", variant: "destructive" }),
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, body }: { id: number; body: Record<string, unknown> }) => {
      const res = await fetch(`${BASE}/api/payments/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error("Gagal update");
      return res.json();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["payments"] });
      toast({ title: "Cicilan ditambahkan" });
      setModalType(null);
      setCicilanForm({ amount: "", method: "Transfer", notes: "", date: "" });
    },
    onError: () => toast({ title: "Gagal menambah cicilan", variant: "destructive" }),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await fetch(`${BASE}/api/payments/${id}`, { method: "DELETE" });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["payments"] });
      toast({ title: "Tagihan dihapus" });
    },
  });

  const displayed = payments.filter((p) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      p.regName?.toLowerCase().includes(q) ||
      p.invoiceNo.toLowerCase().includes(q) ||
      p.regPhone?.toLowerCase().includes(q)
    );
  });

  const totalBill = displayed.reduce((s, p) => s + p.programCost, 0);
  const totalPaid = displayed.reduce((s, p) => s + p.totalPaid, 0);
  const totalRemaining = displayed.reduce((s, p) => {
    const rem = p.programCost - p.voucherAmount - p.totalPaid;
    return s + Math.max(0, rem);
  }, 0);

  function downloadCSV() {
    const headers = ["No. Invoice", "Nama", "HP", "Sekolah", "Kelas", "Program", "Cabang", "Biaya Program", "Voucher", "Nominal Voucher", "Total Dibayar", "Sisa", "Jatuh Tempo", "Status"];
    const rows = displayed.map((p) => {
      const rem = Math.max(0, p.programCost - p.voucherAmount - p.totalPaid);
      return [p.invoiceNo, p.regName, p.regPhone, p.regSchool, p.regGrade, p.regProgram, p.regBranch, p.programCost, p.voucherCode ?? "", p.voucherAmount, p.totalPaid, rem, p.dueDate ?? "", p.status];
    });
    const csv = [headers, ...rows].map((r) => r.map((c) => `"${c ?? ""}"`).join(",")).join("\n");
    const a = document.createElement("a");
    a.href = "data:text/csv;charset=utf-8," + encodeURIComponent("\uFEFF" + csv);
    a.download = `pembayaran_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  }

  if (!auth) return null;

  return (
    <AdminLayout title="Kelola Pembayaran">
      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        {[
          { label: "Total Tagihan", val: formatRp(totalBill), color: "text-foreground" },
          { label: "Total Dibayar", val: formatRp(totalPaid), color: "text-green-500" },
          { label: "Sisa Tagihan", val: formatRp(totalRemaining), color: "text-[#c8102e]" },
        ].map((s) => (
          <Card key={s.label}>
            <CardContent className="p-4 text-center">
              <p className="text-[11px] text-muted-foreground uppercase tracking-wider mb-1">{s.label}</p>
              <p className={`text-base font-bold ${s.color}`}>{s.val}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 mb-5">
        <div className="relative flex-1 min-w-40">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
          <Input placeholder="Cari nama / no. invoice..." className="pl-8 h-9 text-sm" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <Select value={filterBranch} onValueChange={setFilterBranch}>
          <SelectTrigger className="h-9 w-40 text-sm">
            <SelectValue placeholder="Semua Cabang" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua Cabang</SelectItem>
            {branches.map((b) => <SelectItem key={b.id} value={String(b.id)}>{b.name}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={filterProgram} onValueChange={setFilterProgram}>
          <SelectTrigger className="h-9 w-36 text-sm">
            <SelectValue placeholder="Semua Program" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua Program</SelectItem>
            <SelectItem value="Reguler">Reguler</SelectItem>
            <SelectItem value="Intensif">Intensif</SelectItem>
          </SelectContent>
        </Select>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="h-9 w-36 text-sm">
            <SelectValue placeholder="Semua Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua Status</SelectItem>
            <SelectItem value="Cicilan">Cicilan</SelectItem>
            <SelectItem value="Lunas">Lunas</SelectItem>
            <SelectItem value="Menunggak">Menunggak</SelectItem>
          </SelectContent>
        </Select>
        <Button size="sm" variant="outline" onClick={downloadCSV} className="h-9 gap-1.5">
          <Download className="w-3.5 h-3.5" /> CSV
        </Button>
      </div>

      {isLoading ? (
        <p className="text-muted-foreground">Memuat...</p>
      ) : displayed.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center text-muted-foreground">
            <Wallet className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p>Belum ada data pembayaran.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {displayed.map((p) => {
            const remaining = Math.max(0, p.programCost - p.voucherAmount - p.totalPaid);
            const pct = p.programCost > 0 ? Math.round((p.totalPaid / (p.programCost - p.voucherAmount)) * 100) : 0;
            const isOpen = expanded === p.id;
            return (
              <Card key={p.id} className={p.status === "Menunggak" ? "border-destructive/50" : ""}>
                <CardContent className="p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <h3 className="font-bold">{p.regName}</h3>
                        {statusBadge(p.status)}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {p.regSchool ?? "—"} · {p.regGrade ?? "—"} · Program {p.regProgram} · Cabang {p.regBranch}
                      </p>
                      <p className="text-[11px] font-mono text-muted-foreground mt-0.5">{p.invoiceNo}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-xs text-muted-foreground">Sisa Tagihan</p>
                      <p className={`font-extrabold text-lg ${remaining > 0 ? "text-[#c8102e]" : "text-green-500"}`}>
                        {formatRp(remaining)}
                      </p>
                      <p className="text-[11px] text-muted-foreground">Jatuh tempo: {formatDue(p.dueDate)}</p>
                    </div>
                  </div>

                  {/* Progress */}
                  <div className="mt-3 mb-3">
                    <div className="flex justify-between text-xs text-muted-foreground mb-1">
                      <span>Terbayar {formatRp(p.totalPaid)}</span>
                      <span>Total {formatRp(p.programCost - p.voucherAmount)}</span>
                    </div>
                    <Progress value={Math.min(100, pct)} className="h-2" />
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" variant="outline" onClick={() => { setSelectedPayment(p); setModalType("cicilan"); }}>
                      <Plus className="w-3.5 h-3.5 mr-1" /> Tambah Cicilan
                    </Button>
                    {remaining > 0 && p.regPhone && (
                      <Button size="sm" variant="outline" asChild>
                        <a href={buildWaUrl(p.regPhone, buildWaMsg(p.regName ?? "", remaining))} target="_blank" rel="noreferrer">
                          <MessageSquare className="w-3.5 h-3.5 mr-1" /> Notif WA
                        </a>
                      </Button>
                    )}
                    <Button size="sm" variant="ghost" onClick={() => setExpanded(isOpen ? null : p.id)}>
                      {isOpen ? <ChevronUp className="w-3.5 h-3.5 mr-1" /> : <ChevronDown className="w-3.5 h-3.5 mr-1" />}
                      Detail
                    </Button>
                    {auth.role === "super" && (
                      <Button size="sm" variant="ghost" className="text-destructive hover:text-destructive" onClick={() => {
                        if (confirm("Hapus data pembayaran ini?")) deleteMutation.mutate(p.id);
                      }}>
                        Hapus
                      </Button>
                    )}
                  </div>

                  {isOpen && (
                    <div className="mt-4 pt-4 border-t space-y-2 text-sm">
                      <div className="grid sm:grid-cols-2 gap-2">
                        <div><span className="text-muted-foreground">HP: </span>{p.regPhone}</div>
                        {p.regEmail && <div><span className="text-muted-foreground">Email: </span>{p.regEmail}</div>}
                        <div><span className="text-muted-foreground">Biaya Program: </span>{formatRp(p.programCost)}</div>
                        {p.voucherAmount > 0 && (
                          <div><span className="text-muted-foreground">Diskon ({p.voucherCode}): </span>-{formatRp(p.voucherAmount)}</div>
                        )}
                        <div><span className="text-muted-foreground">Total Dibayar: </span>{formatRp(p.totalPaid)}</div>
                        <div><span className="text-muted-foreground">Metode Terakhir: </span>{p.paymentMethod ?? "—"}</div>
                      </div>
                      {p.notes && (
                        <div className="bg-muted/50 rounded-md p-2.5">
                          <span className="text-muted-foreground">Catatan: </span>{p.notes}
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Modal: Buat Tagihan */}
      <Dialog open={modalType === "buat"} onOpenChange={(o) => { if (!o) { setModalType(null); setSelectedPayment(null); } }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Buat Tagihan Baru</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Biaya Program (Rp)</Label>
              <Input type="number" placeholder="0" value={buatForm.programCost} onChange={(e) => setBuatForm({ ...buatForm, programCost: e.target.value })} className="mt-1" />
            </div>
            <div>
              <Label>Jatuh Tempo</Label>
              <Input type="date" value={buatForm.dueDate} onChange={(e) => setBuatForm({ ...buatForm, dueDate: e.target.value })} className="mt-1" />
            </div>
            <div>
              <Label>Catatan (opsional)</Label>
              <Textarea placeholder="Catatan tambahan..." value={buatForm.notes} onChange={(e) => setBuatForm({ ...buatForm, notes: e.target.value })} className="mt-1" rows={2} />
            </div>
            <Button className="w-full" disabled={createMutation.isPending} onClick={() => {
              if (!selectedPayment || !buatForm.programCost) return;
              createMutation.mutate({
                registrationId: selectedPayment.registrationId,
                programCost: Number(buatForm.programCost),
                voucherCode: selectedPayment.voucherCode,
                voucherAmount: selectedPayment.regDiscPct ?? 0,
                dueDate: buatForm.dueDate || null,
                notes: buatForm.notes || null,
              });
            }}>
              Buat Tagihan
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Modal: Tambah Cicilan */}
      <Dialog open={modalType === "cicilan"} onOpenChange={(o) => { if (!o) { setModalType(null); setSelectedPayment(null); } }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Tambah Cicilan — {selectedPayment?.regName}</DialogTitle>
          </DialogHeader>
          {selectedPayment && (
            <div className="space-y-4">
              <div className="bg-muted/50 rounded-lg p-3 text-sm space-y-1">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Biaya Program</span>
                  <span>{formatRp(selectedPayment.programCost)}</span>
                </div>
                {selectedPayment.voucherAmount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Diskon ({selectedPayment.voucherCode})</span>
                    <span>-{formatRp(selectedPayment.voucherAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Sudah Dibayar</span>
                  <span>{formatRp(selectedPayment.totalPaid)}</span>
                </div>
                <div className="flex justify-between font-bold border-t pt-1 mt-1">
                  <span>Sisa Tagihan</span>
                  <span className="text-[#c8102e]">{formatRp(Math.max(0, selectedPayment.programCost - selectedPayment.voucherAmount - selectedPayment.totalPaid))}</span>
                </div>
              </div>
              <div>
                <Label>Jumlah Cicilan (Rp)</Label>
                <Input type="number" placeholder="0" value={cicilanForm.amount} onChange={(e) => setCicilanForm({ ...cicilanForm, amount: e.target.value })} className="mt-1" />
              </div>
              <div>
                <Label>Metode Pembayaran</Label>
                <Select value={cicilanForm.method} onValueChange={(v) => setCicilanForm({ ...cicilanForm, method: v })}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Transfer">Transfer Bank</SelectItem>
                    <SelectItem value="Tunai">Tunai</SelectItem>
                    <SelectItem value="QRIS">QRIS</SelectItem>
                    <SelectItem value="Lainnya">Lainnya</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Catatan (opsional)</Label>
                <Input placeholder="Catatan pembayaran..." value={cicilanForm.notes} onChange={(e) => setCicilanForm({ ...cicilanForm, notes: e.target.value })} className="mt-1" />
              </div>
              <Button className="w-full" disabled={updateMutation.isPending || !cicilanForm.amount} onClick={() => {
                if (!selectedPayment || !cicilanForm.amount) return;
                updateMutation.mutate({
                  id: selectedPayment.id,
                  body: {
                    addAmount: Number(cicilanForm.amount),
                    paymentMethod: cicilanForm.method,
                    notes: cicilanForm.notes || undefined,
                  },
                });
              }}>
                Simpan Cicilan
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}

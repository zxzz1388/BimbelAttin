import { useQueryClient } from "@tanstack/react-query";
import { AdminLayout, useRequireAuth } from "@/components/admin-layout";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  useListRegistrations,
  useUpdateRegistration,
  useDeleteRegistration,
  getListRegistrationsQueryKey,
  getGetAdminStatsQueryKey,
} from "@workspace/api-client-react";
import { Check, Download, MessageSquare, Search, Trash2, X } from "lucide-react";
import { useState } from "react";
import type { Registration } from "@workspace/api-client-react";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");
const STATUSES = ["Semua", "Baru", "Disetujui", "Ditolak"] as const;

type ApproveState = {
  reg: Registration;
};

export default function AdminPendaftaran() {
  const auth = useRequireAuth();
  const qc = useQueryClient();
  const [filter, setFilter] = useState<(typeof STATUSES)[number]>("Semua");
  const [searchCode, setSearchCode] = useState("");

  const [approveModal, setApproveModal] = useState<ApproveState | null>(null);
  const [billingForm, setBillingForm] = useState({ programCost: "", dueDate: "" });
  const [billingPending, setBillingPending] = useState(false);

  const isMarketing = auth?.role === "marketing";
  const isBranch = auth?.role === "branch";

  const params: { branchId?: number; status?: string; discCode?: string } = {};
  if (isBranch && auth.branchId) params.branchId = auth.branchId;
  if (isMarketing && auth.discCode) params.discCode = auth.discCode;
  if (filter !== "Semua") params.status = filter;

  const { data: regs = [], isLoading } = useListRegistrations(
    Object.keys(params).length ? params : undefined,
  );
  const updateMutation = useUpdateRegistration();
  const deleteMutation = useDeleteRegistration();

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: getListRegistrationsQueryKey() });
    qc.invalidateQueries({ queryKey: getGetAdminStatsQueryKey() });
  };

  const setStatus = (id: number, status: "Disetujui" | "Ditolak") =>
    updateMutation.mutate({ id, data: { status } }, { onSuccess: invalidate });

  const remove = (id: number) => {
    if (confirm("Hapus pendaftaran ini?")) {
      deleteMutation.mutate({ id }, { onSuccess: invalidate });
    }
  };

  const displayedRegs = auth?.role === "super" && searchCode.trim()
    ? regs.filter((r) => r.discCode?.toLowerCase().includes(searchCode.trim().toLowerCase()))
    : regs;

  function downloadCSV() {
    const headers = ["Nama", "HP", "Email", "Sekolah", "Kelas", "Program", "Cabang", "Kode Diskon", "Nominal Diskon", "Status", "Tanggal Daftar"];
    const rows = displayedRegs.map((r) => [
      r.name,
      r.phone,
      r.email ?? "",
      r.school ?? "",
      r.grade ?? "",
      r.program,
      r.branch,
      r.discCode ?? "",
      r.discPct > 0 ? r.discPct : "",
      r.status,
      new Date(r.createdAt).toLocaleString("id-ID"),
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map((c) => `"${String(c ?? "").replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const a = document.createElement("a");
    a.href = "data:text/csv;charset=utf-8," + encodeURIComponent("\uFEFF" + csv);
    a.download = `pendaftaran_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  }

  async function handleApproveWithBilling(skipBilling = false) {
    if (!approveModal) return;
    setBillingPending(true);
    try {
      await new Promise<void>((resolve, reject) =>
        updateMutation.mutate(
          { id: approveModal.reg.id, data: { status: "Disetujui" } },
          { onSuccess: () => { invalidate(); resolve(); }, onError: reject }
        )
      );
      if (!skipBilling && billingForm.programCost) {
        await fetch(`${BASE}/api/payments`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            registrationId: approveModal.reg.id,
            programCost: Number(billingForm.programCost),
            voucherCode: approveModal.reg.discCode ?? null,
            voucherName: approveModal.reg.discCode ?? null,
            voucherAmount: approveModal.reg.discPct ?? 0,
            dueDate: billingForm.dueDate || null,
          }),
        });
      }
    } finally {
      setBillingPending(false);
      setApproveModal(null);
      setBillingForm({ programCost: "", dueDate: "" });
    }
  }

  return (
    <AdminLayout title="Pendaftaran">
      {/* Filter bar */}
      <div className="flex flex-wrap gap-2 mb-5 items-center justify-between">
        <div className="flex flex-wrap gap-2">
          {STATUSES.map((s) => (
            <Button key={s} variant={filter === s ? "default" : "outline"} size="sm" onClick={() => setFilter(s)}>
              {s}
            </Button>
          ))}
        </div>

        <div className="flex gap-2 items-center">
          {auth?.role === "super" && (
            <div className="relative w-52">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
              <Input
                placeholder="Cari kode diskon/voucer..."
                value={searchCode}
                onChange={(e) => setSearchCode(e.target.value)}
                className="pl-8 h-9 text-sm"
              />
            </div>
          )}
          <Button size="sm" variant="outline" onClick={downloadCSV} className="h-9 gap-1.5 shrink-0">
            <Download className="w-3.5 h-3.5" /> Download CSV
          </Button>
        </div>

        {isMarketing && auth.discCode && (
          <div className="text-sm text-muted-foreground w-full">
            Menampilkan pendaftaran dengan kode{" "}
            <span className="font-mono font-semibold text-foreground bg-muted px-1.5 py-0.5 rounded">{auth.discCode}</span>
          </div>
        )}
      </div>

      {isLoading ? (
        <p className="text-muted-foreground">Memuat...</p>
      ) : displayedRegs.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center text-muted-foreground">
            {isMarketing
              ? `Belum ada pendaftaran menggunakan kode ${auth.discCode}.`
              : "Belum ada pendaftaran."}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {displayedRegs.map((r) => (
            <Card key={r.id}>
              <CardContent className="p-5">
                <div className="flex flex-wrap items-start gap-3 justify-between mb-3">
                  <div>
                    <h3 className="font-bold">{r.name}</h3>
                    <p className="text-xs text-muted-foreground">
                      {r.school ?? "—"} · {r.grade ?? "—"} · Program {r.program}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">Cabang: {r.branch}</p>
                  </div>
                  <Badge
                    variant={r.status === "Disetujui" ? "default" : r.status === "Ditolak" ? "destructive" : "secondary"}
                  >
                    {r.status}
                  </Badge>
                </div>
                <div className="grid sm:grid-cols-2 gap-x-6 gap-y-1 text-sm mb-3">
                  <div><span className="text-muted-foreground">HP: </span>{r.phone}</div>
                  {r.email && <div><span className="text-muted-foreground">Email: </span>{r.email}</div>}
                  {r.discCode && (
                    <div>
                      <span className="text-muted-foreground">Kode: </span>
                      <span className="font-mono font-semibold">{r.discCode}</span>
                      {r.discPct > 0 && <span className="text-muted-foreground"> (Rp {r.discPct.toLocaleString("id-ID")})</span>}
                    </div>
                  )}
                  <div><span className="text-muted-foreground">Tanggal: </span>{new Date(r.createdAt).toLocaleString("id-ID")}</div>
                </div>
                {r.message && (
                  <div className="text-sm bg-muted/50 rounded-md p-3 mb-3">
                    <span className="text-muted-foreground">Pesan: </span>{r.message}
                  </div>
                )}

                {!isMarketing && (
                  <div className="flex flex-wrap gap-2">
                    {r.status === "Baru" && (
                      <>
                        <Button size="sm" onClick={() => { setApproveModal({ reg: r }); setBillingForm({ programCost: "", dueDate: "" }); }} disabled={updateMutation.isPending}>
                          <Check className="w-4 h-4 mr-1" /> Setujui
                        </Button>
                        <Button size="sm" variant="destructive" onClick={() => setStatus(r.id, "Ditolak")} disabled={updateMutation.isPending}>
                          <X className="w-4 h-4 mr-1" /> Tolak
                        </Button>
                      </>
                    )}
                    <Button size="sm" variant="outline" asChild>
                      <a href={`https://wa.me/${r.phone.replace(/\D/g, "").replace(/^0/, "62")}`} target="_blank" rel="noreferrer">
                        <MessageSquare className="w-4 h-4 mr-1" /> WhatsApp
                      </a>
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => remove(r.id)}>
                      <Trash2 className="w-4 h-4 mr-1" /> Hapus
                    </Button>
                  </div>
                )}

                {isMarketing && (
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" variant="outline" asChild>
                      <a href={`https://wa.me/${r.phone.replace(/\D/g, "").replace(/^0/, "62")}`} target="_blank" rel="noreferrer">
                        <MessageSquare className="w-4 h-4 mr-1" /> WhatsApp
                      </a>
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Approve + Billing Modal */}
      <Dialog open={!!approveModal} onOpenChange={(o) => { if (!o) setApproveModal(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Setujui Pendaftaran</DialogTitle>
          </DialogHeader>
          {approveModal && (
            <div className="space-y-4">
              <div className="bg-muted/50 rounded-lg p-3 text-sm space-y-1">
                <p className="font-semibold">{approveModal.reg.name}</p>
                <p className="text-muted-foreground">{approveModal.reg.school ?? "—"} · {approveModal.reg.grade ?? "—"} · Program {approveModal.reg.program}</p>
                <p className="text-muted-foreground">Cabang: {approveModal.reg.branch}</p>
                {approveModal.reg.discCode && (
                  <p className="text-muted-foreground">Voucher: <span className="font-mono font-semibold text-foreground">{approveModal.reg.discCode}</span> (Rp {approveModal.reg.discPct?.toLocaleString("id-ID")})</p>
                )}
              </div>

              <div className="border rounded-lg p-4 space-y-3">
                <p className="text-sm font-semibold">Input Pembiayaan (opsional)</p>
                <div>
                  <Label className="text-xs">Biaya Program (Rp)</Label>
                  <div className="flex items-center border rounded-md overflow-hidden mt-1">
                    <span className="px-3 py-2 bg-muted text-sm font-medium border-r text-muted-foreground">Rp</span>
                    <Input
                      type="number"
                      placeholder="0"
                      value={billingForm.programCost}
                      onChange={(e) => setBillingForm({ ...billingForm, programCost: e.target.value })}
                      className="border-0 rounded-none focus-visible:ring-0"
                    />
                  </div>
                </div>
                <div>
                  <Label className="text-xs">Jatuh Tempo Pembayaran</Label>
                  <Input
                    type="date"
                    value={billingForm.dueDate}
                    onChange={(e) => setBillingForm({ ...billingForm, dueDate: e.target.value })}
                    className="mt-1"
                  />
                </div>
              </div>

              <div className="flex gap-2">
                <Button
                  className="flex-1"
                  disabled={billingPending}
                  onClick={() => handleApproveWithBilling(false)}
                >
                  <Check className="w-4 h-4 mr-1" />
                  Setujui & Buat Tagihan
                </Button>
                <Button
                  variant="outline"
                  disabled={billingPending}
                  onClick={() => handleApproveWithBilling(true)}
                >
                  Setujui Saja
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}

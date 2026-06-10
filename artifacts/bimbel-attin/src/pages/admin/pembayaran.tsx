import { useState, useMemo, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { AdminLayout, useRequireAuth } from "@/components/admin-layout";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useToast } from "@/hooks/use-toast";
import { useListBranches, useListRegistrations } from "@workspace/api-client-react";
import type { ListRegistrationsParams } from "@workspace/api-client-react";
import {
  ChevronDown, ChevronUp, Copy, Download, ExternalLink,
  FileText, MessageSquare, Printer, RefreshCw, Search, Trash2,
  Building2, CheckSquare, Square,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

type RegRow = {
  id: number;
  name: string;
  phone: string;
  email?: string | null;
  school?: string | null;
  grade?: string | null;
  program: string;
  branch: string;
  branchId?: number | null;
  status: string;
  discCode?: string | null;
  discPct: number;
  createdAt: string;
};

type PaymentRow = {
  id: number;
  registrationId: number;
  invoiceNo: string;
  programCost: number;
  voucherCode?: string | null;
  voucherName?: string | null;
  voucherAmount: number;
  totalPaid: number;
  dueDate?: string | null;
  paymentMethod?: string | null;
  notes?: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
  regName?: string | null;
  regPhone?: string | null;
  regBranch?: string | null;
  regBranchId?: number | null;
  regDiscCode?: string | null;
};

type EditForm = {
  programCost: string;
  voucherCode: string;
  voucherName: string;
  voucherAmount: string;
  totalPaid: string;
  dueDate: string;
  paymentMethod: string;
  notes: string;
};

function defaultForm(payment?: PaymentRow, reg?: RegRow): EditForm {
  return {
    programCost: String(payment?.programCost ?? ""),
    voucherCode: payment?.voucherCode ?? reg?.discCode ?? "",
    voucherName: payment?.voucherName ?? "",
    voucherAmount: String(payment?.voucherAmount ?? reg?.discPct ?? 0),
    totalPaid: String(payment?.totalPaid ?? 0),
    dueDate: payment?.dueDate ?? "",
    paymentMethod: payment?.paymentMethod ?? "Transfer Bank",
    notes: payment?.notes ?? "",
  };
}

function formatRp(n: number) {
  return "Rp " + n.toLocaleString("id-ID");
}

function formatDate(d?: string | null) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("id-ID", { day: "2-digit", month: "2-digit", year: "numeric" });
}

function payStatusBadge(s: string) {
  if (s === "Lunas") return <Badge className="bg-green-600 text-white text-[10px] px-2">Lunas</Badge>;
  if (s === "Menunggak") return <Badge variant="destructive" className="text-[10px] px-2">Menunggak</Badge>;
  return <Badge className="bg-yellow-600 text-white text-[10px] px-2">Cicilan</Badge>;
}

function regStatusBadge(s: string) {
  if (s === "Disetujui") return <Badge className="bg-green-600 text-white text-[10px] px-2">Disetujui</Badge>;
  if (s === "Ditolak") return <Badge variant="destructive" className="text-[10px] px-2">Ditolak</Badge>;
  return <Badge variant="secondary" className="text-[10px] px-2">Baru</Badge>;
}

function buildWaMsg(name: string, remaining: number, invoiceNo: string) {
  return `Halo ${name}, berikut informasi tagihan bimbel Anda:\n\nNo. Kwitansi: ${invoiceNo}\nSisa Pembayaran: ${formatRp(remaining)}\n\nSilahkan melakukan pembayaran sesuai jadwal yang ditentukan.\n\nTerimakasih (Attin Bimbel)`;
}

function buildWaUrl(phone: string, msg: string) {
  const clean = phone.replace(/\D/g, "").replace(/^0/, "62");
  return `https://wa.me/${clean}?text=${encodeURIComponent(msg)}`;
}

function printKwitansi(reg: RegRow, payment: PaymentRow) {
  const remaining = Math.max(0, payment.programCost - payment.voucherAmount - payment.totalPaid);
  const html = `
<!DOCTYPE html>
<html lang="id">
<head><meta charset="UTF-8"><title>Kwitansi ${payment.invoiceNo}</title>
<style>
  body { font-family: Arial, sans-serif; max-width: 600px; margin: 40px auto; padding: 20px; }
  h1 { color: #c8102e; margin: 0; } h2 { color: #555; margin: 0 0 4px; }
  .header { border-bottom: 3px double #c8102e; padding-bottom: 12px; margin-bottom: 16px; }
  .brand { color: #d4a017; font-weight: bold; } 
  .row { display: flex; justify-content: space-between; padding: 4px 0; border-bottom: 1px dotted #eee; }
  .label { color: #666; } .total { font-weight: bold; font-size: 1.1em; color: #c8102e; }
  .footer { margin-top: 32px; text-align: right; }
  .sign { border-top: 1px solid #333; width: 160px; text-align: center; padding-top: 4px; font-size: 12px; display: inline-block; }
  @media print { body { margin: 0; } }
</style></head>
<body>
<div class="header">
  <h1>Attin Bimbel</h1>
  <h2 class="brand">Bimbingan Belajar Indonesia</h2>
  <p style="margin:8px 0 0; color:#666; font-size:13px;">Kwitansi Pembayaran</p>
</div>
<div class="row"><span class="label">No. Kwitansi</span><span><b>${payment.invoiceNo}</b></span></div>
<div class="row"><span class="label">Tanggal</span><span>${new Date().toLocaleDateString("id-ID",{day:"2-digit",month:"long",year:"numeric"})}</span></div>
<div class="row"><span class="label">Nama Siswa</span><span>${reg.name}</span></div>
<div class="row"><span class="label">Sekolah / Kelas</span><span>${reg.school ?? "—"} / ${reg.grade ?? "—"}</span></div>
<div class="row"><span class="label">Program</span><span>${reg.program}</span></div>
<div class="row"><span class="label">Cabang</span><span>${reg.branch}</span></div>
<br>
<div class="row"><span class="label">Biaya Program</span><span>${formatRp(payment.programCost)}</span></div>
${payment.voucherAmount > 0 ? `<div class="row"><span class="label">Diskon (${payment.voucherCode ?? ""})</span><span style="color:green">- ${formatRp(payment.voucherAmount)}</span></div>` : ""}
<div class="row"><span class="label">Total Dibayarkan</span><span>${formatRp(payment.totalPaid)}</span></div>
<div class="row total"><span>Sisa Pembayaran</span><span>${formatRp(remaining)}</span></div>
<div class="row"><span class="label">Status</span><span>${payment.status}</span></div>
<div class="footer"><div class="sign">Admin Attin Bimbel</div></div>
<script>window.onload=()=>window.print();</script>
</body></html>`;
  const w = window.open("", "_blank");
  if (w) { w.document.write(html); w.document.close(); }
}

const TAB_LABELS = ["Semua", "Disetujui", "Baru", "Ditolak"] as const;
type Tab = typeof TAB_LABELS[number];

const METHODS = ["Transfer Bank", "Tunai", "QRIS", "Lainnya"];

/* ─────────────────────── Download Panel ─────────────────────── */
type DownloadOpts = {
  types: string[];
  branchId: string;
  program: string;
  payStatus: string;
  dateFrom: string;
  dateTo: string;
  format: "csv" | "excel";
};

function DownloadPanel({ regsWithPay, branches, onClose }: {
  regsWithPay: Array<{ reg: RegRow; payment?: PaymentRow }>;
  branches: Array<{ id: number; name: string }>;
  onClose: () => void;
}) {
  const [opts, setOpts] = useState<DownloadOpts>({
    types: ["Semua Siswa", "Data Pembayaran"],
    branchId: "all",
    program: "all",
    payStatus: "all",
    dateFrom: "",
    dateTo: "",
    format: "csv",
  });

  function toggle(type: string) {
    setOpts((o) => ({
      ...o,
      types: o.types.includes(type) ? o.types.filter((t) => t !== type) : [...o.types, type],
    }));
  }

  function download() {
    let rows = regsWithPay;
    if (opts.branchId !== "all") rows = rows.filter((r) => String(r.reg.branchId) === opts.branchId);
    if (opts.program !== "all") rows = rows.filter((r) => r.reg.program === opts.program);
    if (opts.payStatus !== "all") rows = rows.filter((r) => r.payment?.status === opts.payStatus);

    const headers = ["Nama", "Sekolah", "Kelas", "Program", "Cabang", "Status Daftar", "Kode Voucher", "Biaya Program", "Voucher", "Dibayar", "Sisa", "Status Bayar", "Jatuh Tempo"];
    const csvRows = rows.map(({ reg, payment }) => {
      const rem = payment ? Math.max(0, payment.programCost - payment.voucherAmount - payment.totalPaid) : 0;
      return [
        reg.name, reg.school ?? "", reg.grade ?? "", reg.program, reg.branch, reg.status,
        payment?.voucherCode ?? "", payment?.programCost ?? "", payment?.voucherAmount ?? "",
        payment?.totalPaid ?? "", rem, payment?.status ?? "", payment?.dueDate ?? "",
      ];
    });
    const csv = [headers, ...csvRows].map((r) => r.map((c) => `"${c ?? ""}"`).join(",")).join("\n");
    const a = document.createElement("a");
    a.href = "data:text/csv;charset=utf-8," + encodeURIComponent("\uFEFF" + csv);
    a.download = `data_siswa_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    onClose();
  }

  const TYPE_OPTIONS = ["Semua Siswa", "Data Disetujui", "Data Baru", "Data Ditolak", "Data Pembayaran", "Data Voucher"];

  return (
    <div className="w-72 p-4 space-y-4 text-sm">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-base">Download Data</h3>
      </div>
      <div>
        <p className="text-xs text-muted-foreground font-medium mb-2">Pilih Data</p>
        <div className="space-y-1.5">
          {TYPE_OPTIONS.map((t) => (
            <button key={t} onClick={() => toggle(t)} className="flex items-center gap-2 w-full text-left hover:text-foreground text-foreground/80">
              {opts.types.includes(t)
                ? <CheckSquare className="w-4 h-4 text-[#c8102e] shrink-0" />
                : <Square className="w-4 h-4 text-muted-foreground shrink-0" />}
              <span className="text-xs">{t}</span>
            </button>
          ))}
        </div>
      </div>
      <div>
        <p className="text-xs text-muted-foreground font-medium mb-2">Filter (Opsional)</p>
        <div className="space-y-2">
          <div>
            <Label className="text-xs">Cabang</Label>
            <Select value={opts.branchId} onValueChange={(v) => setOpts({ ...opts, branchId: v })}>
              <SelectTrigger className="h-8 text-xs mt-1"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Cabang</SelectItem>
                {branches.map((b) => <SelectItem key={b.id} value={String(b.id)}>{b.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-xs">Program</Label>
            <Select value={opts.program} onValueChange={(v) => setOpts({ ...opts, program: v })}>
              <SelectTrigger className="h-8 text-xs mt-1"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Program</SelectItem>
                <SelectItem value="Reguler">Reguler</SelectItem>
                <SelectItem value="Intensif">Intensif</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-xs">Status Pembayaran</Label>
            <Select value={opts.payStatus} onValueChange={(v) => setOpts({ ...opts, payStatus: v })}>
              <SelectTrigger className="h-8 text-xs mt-1"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua</SelectItem>
                <SelectItem value="Cicilan">Cicilan</SelectItem>
                <SelectItem value="Lunas">Lunas</SelectItem>
                <SelectItem value="Menunggak">Menunggak</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>
      <div>
        <p className="text-xs text-muted-foreground font-medium mb-2">Format File</p>
        <div className="flex gap-4">
          {(["csv", "excel"] as const).map((f) => (
            <button key={f} onClick={() => setOpts({ ...opts, format: f })} className="flex items-center gap-1.5 text-xs">
              <div className={`w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center ${opts.format === f ? "border-[#c8102e]" : "border-muted-foreground"}`}>
                {opts.format === f && <div className="w-1.5 h-1.5 rounded-full bg-[#c8102e]" />}
              </div>
              {f === "csv" ? "CSV (.csv)" : "Excel (.xlsx)"}
            </button>
          ))}
        </div>
      </div>
      <Button className="w-full h-9 gap-2" style={{ background: "linear-gradient(135deg,#c8102e 0%,#a00d24 100%)" }} onClick={download}>
        <Download className="w-4 h-4" /> Download
      </Button>
    </div>
  );
}

/* ─────────────────────── Payment Card ─────────────────────── */
function PaymentCard({
  index, reg, payment, isOpen, onToggle, auth,
  onSave, onDelete, saving,
}: {
  index: number;
  reg: RegRow;
  payment?: PaymentRow;
  isOpen: boolean;
  onToggle: () => void;
  auth: { role: string };
  onSave: (form: EditForm) => void;
  onDelete: () => void;
  saving: boolean;
}) {
  const [form, setForm] = useState<EditForm>(() => defaultForm(payment, reg));
  const prevOpenRef = useRef(false);

  if (isOpen && !prevOpenRef.current) {
    prevOpenRef.current = true;
    const fresh = defaultForm(payment, reg);
    if (JSON.stringify(fresh) !== JSON.stringify(form)) {
      setTimeout(() => setForm(fresh), 0);
    }
  }
  if (!isOpen) prevOpenRef.current = false;

  const programCost = Number(form.programCost) || 0;
  const voucherAmt = Number(form.voucherAmount) || 0;
  const totalPaid = Number(form.totalPaid) || 0;
  const remaining = Math.max(0, programCost - voucherAmt - totalPaid);
  const hasPay = !!payment;

  function copy(text: string) {
    navigator.clipboard.writeText(text).catch(() => {});
  }

  const waMsg = hasPay ? buildWaMsg(reg.name, remaining, payment!.invoiceNo) : "";
  const waUrl = reg.phone ? buildWaUrl(reg.phone, waMsg) : "";

  function Field({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
    return (
      <div className="space-y-1">
        <Label className="text-[10px] text-muted-foreground uppercase tracking-wider flex items-center gap-1">
          {icon}{label}
        </Label>
        {children}
      </div>
    );
  }

  return (
    <Card className={`overflow-hidden transition-colors ${payment?.status === "Menunggak" ? "border-destructive/60" : payment?.status === "Lunas" ? "border-green-600/40" : ""}`}>
      {/* ── Card header ── */}
      <CardContent className="p-0">
        <button
          className="w-full text-left p-4 flex items-start gap-3 hover:bg-muted/30 transition-colors"
          onClick={onToggle}
        >
          {/* Number badge */}
          <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold shrink-0 mt-0.5"
            style={{ background: "linear-gradient(135deg,#c8102e,#a00d24)" }}>
            {index}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-bold text-sm">{reg.name}</span>
              {payment ? payStatusBadge(payment.status) : regStatusBadge(reg.status)}
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              {reg.school ?? "—"} &bull; {reg.grade ?? "—"} &bull; Program {reg.program}
            </p>
            <p className="text-xs font-semibold mt-0.5" style={{ color: "#c8102e" }}>
              ATTIN {reg.branch.toUpperCase()}
            </p>
          </div>

          <div className="text-right shrink-0 mr-1">
            {payment && (
              <>
                <p className="text-xs text-muted-foreground">Sisa:</p>
                <p className={`font-extrabold text-sm ${remaining > 0 ? "text-[#c8102e]" : "text-green-500"}`}>
                  {formatRp(remaining)}
                </p>
                <p className="text-[10px] text-muted-foreground">
                  {payment.dueDate ? `Jatuh Tempo: ${formatDate(payment.dueDate)}` : ""}
                </p>
              </>
            )}
          </div>

          {isOpen
            ? <ChevronUp className="w-4 h-4 text-muted-foreground shrink-0 mt-1" />
            : <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0 mt-1" />}
        </button>

        {/* ── Expanded section ── */}
        <AnimatePresence initial={false}>
          {isOpen && (
            <motion.div
              key="panel"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.22, ease: "easeInOut" }}
              className="overflow-hidden"
            >
              <div className="px-4 pb-5 pt-2 border-t border-border/60">
                {/* Section header */}
                <div className="flex items-center gap-2 mb-4">
                  <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">DATA PEMBAYARAN</span>
                  {hasPay && <Badge className="bg-green-600 text-white text-[10px] px-1.5">Aktif</Badge>}
                  {!hasPay && reg.status !== "Disetujui" && (
                    <Badge variant="secondary" className="text-[10px] px-1.5">Belum Disetujui</Badge>
                  )}
                </div>

                {/* Kwitansi no */}
                {hasPay && (
                  <div className="flex items-center gap-2 bg-muted/40 rounded-lg px-3 py-2 mb-4">
                    <FileText className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                    <span className="text-xs text-muted-foreground">No. Kwitansi</span>
                    <span className="font-mono text-xs font-bold flex-1 text-center">{payment!.invoiceNo}</span>
                    <button onClick={() => copy(payment!.invoiceNo)} className="text-muted-foreground hover:text-foreground transition-colors">
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                {reg.status === "Disetujui" || hasPay ? (
                  <>
                    {/* Two-column form */}
                    <div className="grid sm:grid-cols-2 gap-4">
                      {/* Left column */}
                      <div className="space-y-3">
                        <Field icon={<FileText className="w-3 h-3" />} label="Biaya Program">
                          <Input
                            type="number"
                            placeholder="0"
                            className="h-8 text-sm"
                            value={form.programCost}
                            onChange={(e) => setForm({ ...form, programCost: e.target.value })}
                          />
                        </Field>

                        <Field icon={<Copy className="w-3 h-3" />} label="Kode Voucher">
                          <div className="flex gap-1">
                            <Input
                              className="h-8 text-sm font-mono"
                              placeholder="—"
                              value={form.voucherCode}
                              onChange={(e) => setForm({ ...form, voucherCode: e.target.value })}
                            />
                            {form.voucherCode && (
                              <button onClick={() => copy(form.voucherCode)} className="text-muted-foreground hover:text-foreground">
                                <Copy className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </Field>

                        <Field icon={<FileText className="w-3 h-3" />} label="Nama Voucher">
                          <Input
                            className="h-8 text-sm"
                            placeholder="—"
                            value={form.voucherName}
                            onChange={(e) => setForm({ ...form, voucherName: e.target.value })}
                          />
                        </Field>

                        <Field icon={<FileText className="w-3 h-3" />} label="Nilai Voucher (Rp)">
                          <Input
                            type="number"
                            className="h-8 text-sm"
                            placeholder="0"
                            value={form.voucherAmount}
                            onChange={(e) => setForm({ ...form, voucherAmount: e.target.value })}
                          />
                        </Field>

                        <Field icon={<FileText className="w-3 h-3" />} label="Total Dibayarkan (Rp)">
                          <Input
                            type="number"
                            className="h-8 text-sm"
                            placeholder="0"
                            value={form.totalPaid}
                            onChange={(e) => setForm({ ...form, totalPaid: e.target.value })}
                          />
                        </Field>

                        <div className="bg-muted/40 rounded-lg px-3 py-2 flex justify-between items-center">
                          <span className="text-xs text-muted-foreground">Sisa Pembayaran</span>
                          <span className={`font-extrabold text-sm ${remaining > 0 ? "text-[#c8102e]" : "text-green-500"}`}>
                            {formatRp(remaining)}
                          </span>
                        </div>
                      </div>

                      {/* Right column */}
                      <div className="space-y-3">
                        <Field icon={<FileText className="w-3 h-3" />} label="Jatuh Tempo">
                          <Input
                            type="date"
                            className="h-8 text-sm"
                            value={form.dueDate}
                            onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                          />
                        </Field>

                        <Field icon={<FileText className="w-3 h-3" />} label="Metode Bayar">
                          <Select value={form.paymentMethod} onValueChange={(v) => setForm({ ...form, paymentMethod: v })}>
                            <SelectTrigger className="h-8 text-sm"><SelectValue /></SelectTrigger>
                            <SelectContent>
                              {METHODS.map((m) => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                            </SelectContent>
                          </Select>
                        </Field>

                        <Field icon={<FileText className="w-3 h-3" />} label="Catatan">
                          <Textarea
                            className="text-sm resize-none"
                            rows={2}
                            placeholder="Catatan pembayaran..."
                            value={form.notes}
                            onChange={(e) => setForm({ ...form, notes: e.target.value })}
                          />
                        </Field>
                      </div>
                    </div>

                    {/* Info note */}
                    <p className="text-[10px] text-muted-foreground mt-3 flex items-center gap-1">
                      <span className="text-[#d4a017]">ℹ</span>
                      Sisa pembayaran dihitung otomatis: Biaya Program − Total Dibayarkan − Nilai Voucher
                    </p>

                    {/* Main action buttons */}
                    <div className="flex gap-2 mt-4">
                      <Button
                        className="flex-1 h-9 gap-1.5 text-xs font-bold"
                        style={{ background: "linear-gradient(135deg,#16a34a,#15803d)" }}
                        disabled={saving || !form.programCost}
                        onClick={() => onSave(form)}
                      >
                        <FileText className="w-3.5 h-3.5" />
                        {saving ? "Menyimpan..." : "Simpan Pembayaran"}
                      </Button>

                      {hasPay && remaining > 0 && reg.phone && (
                        <Button
                          variant="outline"
                          className="h-9 gap-1.5 text-xs border-orange-500/50 text-orange-400 hover:bg-orange-500/10"
                          onClick={() => {
                            onSave(form);
                          }}
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          Kirim Penagihan
                        </Button>
                      )}
                    </div>

                    {/* Secondary buttons */}
                    <div className="flex flex-wrap gap-2 mt-2">
                      {hasPay && reg.phone && (
                        <Button variant="outline" size="sm" className="h-8 gap-1.5 text-xs" asChild>
                          <a href={waUrl} target="_blank" rel="noreferrer">
                            <MessageSquare className="w-3.5 h-3.5" />
                            Simpan & Kirim WA
                          </a>
                        </Button>
                      )}

                      {hasPay && (
                        <Button variant="outline" size="sm" className="h-8 gap-1.5 text-xs"
                          onClick={() => printKwitansi(reg, { ...payment!, ...form, programCost: Number(form.programCost), voucherAmount: Number(form.voucherAmount), totalPaid: Number(form.totalPaid) })}>
                          <Printer className="w-3.5 h-3.5" />
                          Cetak Kwitansi
                        </Button>
                      )}

                      {hasPay && reg.phone && (
                        <Button variant="outline" size="sm" className="h-8 gap-1.5 text-xs" asChild>
                          <a href={buildWaUrl(reg.phone, buildWaMsg(reg.name, remaining, payment!.invoiceNo))} target="_blank" rel="noreferrer">
                            <ExternalLink className="w-3.5 h-3.5" />
                            WhatsApp
                          </a>
                        </Button>
                      )}

                      {auth.role === "super" && hasPay && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-8 gap-1.5 text-xs border-destructive/50 text-destructive hover:bg-destructive/10 ml-auto"
                          onClick={onDelete}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Hapus
                        </Button>
                      )}
                    </div>
                  </>
                ) : (
                  <div className="text-center py-6 text-muted-foreground text-sm">
                    <p>Tagihan hanya dapat dibuat untuk siswa yang sudah disetujui.</p>
                    <p className="text-xs mt-1">Setujui pendaftaran terlebih dahulu di menu Pendaftaran.</p>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}

/* ─────────────────────── Main Page ─────────────────────── */
export default function AdminPembayaran() {
  const auth = useRequireAuth();
  const qc = useQueryClient();
  const { toast } = useToast();
  const { data: branches = [] } = useListBranches();

  const [tab, setTab] = useState<Tab>("Semua");
  const [filterBranch, setFilterBranch] = useState("all");
  const [filterProgram, setFilterProgram] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState<number | null>(null);
  const [downloadOpen, setDownloadOpen] = useState(false);
  const [savingId, setSavingId] = useState<number | null>(null);

  /* ── Role-based query params ── */
  const regParams: ListRegistrationsParams = useMemo(() => {
    if (!auth) return {};
    if (auth.role === "branch" && auth.branchId) return { branchId: auth.branchId };
    if (auth.role === "marketing" && auth.discCode) return { discCode: auth.discCode };
    if (filterBranch !== "all") return { branchId: Number(filterBranch) };
    return {};
  }, [auth, filterBranch]);

  const { data: regs = [], refetch: refetchRegs } = useListRegistrations(regParams, {
    query: { enabled: !!auth },
  });

  const { data: payments = [], refetch: refetchPay } = useQuery<PaymentRow[]>({
    queryKey: ["payments"],
    queryFn: async () => fetch(`${BASE}/api/payments`).then((r) => r.json()),
    enabled: !!auth,
  });

  function refetchAll() {
    refetchRegs();
    refetchPay();
    toast({ title: "Data diperbarui" });
  }

  /* ── Join regs + payments ── */
  const payMap = useMemo(() => {
    const m = new Map<number, PaymentRow>();
    for (const p of payments) m.set(p.registrationId, p);
    return m;
  }, [payments]);

  const regsWithPay = useMemo(() => {
    return (regs as RegRow[]).map((reg) => ({ reg, payment: payMap.get(reg.id) }));
  }, [regs, payMap]);

  /* ── Filter & search ── */
  const tabCounts = useMemo(() => {
    const all = regsWithPay.length;
    return {
      Semua: all,
      Disetujui: regsWithPay.filter((r) => r.reg.status === "Disetujui").length,
      Baru: regsWithPay.filter((r) => r.reg.status === "Baru").length,
      Ditolak: regsWithPay.filter((r) => r.reg.status === "Ditolak").length,
    };
  }, [regsWithPay]);

  const displayed = useMemo(() => {
    let rows = regsWithPay;
    if (tab !== "Semua") rows = rows.filter((r) => r.reg.status === tab);
    if (filterProgram !== "all") rows = rows.filter((r) => r.reg.program === filterProgram);
    if (filterStatus !== "all") rows = rows.filter((r) => r.payment?.status === filterStatus);
    if (dateFrom) rows = rows.filter((r) => r.reg.createdAt >= dateFrom);
    if (dateTo) rows = rows.filter((r) => r.reg.createdAt <= dateTo + "T23:59:59");
    if (search.trim()) {
      const q = search.toLowerCase();
      rows = rows.filter((r) =>
        r.reg.name.toLowerCase().includes(q) ||
        r.reg.phone.toLowerCase().includes(q) ||
        (r.payment?.invoiceNo ?? "").toLowerCase().includes(q) ||
        (r.reg.school ?? "").toLowerCase().includes(q)
      );
    }
    return rows;
  }, [regsWithPay, tab, filterProgram, filterStatus, dateFrom, dateTo, search]);

  /* ── Mutations ── */
  const createMut = useMutation({
    mutationFn: async (body: Record<string, unknown>) => {
      const r = await fetch(`${BASE}/api/payments`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
      });
      if (!r.ok) throw new Error("Gagal");
      return r.json();
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["payments"] }); toast({ title: "Tagihan dibuat" }); },
    onError: () => toast({ title: "Gagal membuat tagihan", variant: "destructive" }),
  });

  const updateMut = useMutation({
    mutationFn: async ({ id, body }: { id: number; body: Record<string, unknown> }) => {
      const r = await fetch(`${BASE}/api/payments/${id}`, {
        method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
      });
      if (!r.ok) throw new Error("Gagal");
      return r.json();
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["payments"] }); toast({ title: "Pembayaran disimpan" }); },
    onError: () => toast({ title: "Gagal menyimpan", variant: "destructive" }),
  });

  const deleteMut = useMutation({
    mutationFn: async (id: number) => {
      await fetch(`${BASE}/api/payments/${id}`, { method: "DELETE" });
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["payments"] }); toast({ title: "Tagihan dihapus" }); },
  });

  function handleSave(reg: RegRow, payment: PaymentRow | undefined, form: EditForm) {
    const body = {
      registrationId: reg.id,
      programCost: Number(form.programCost),
      voucherCode: form.voucherCode || null,
      voucherName: form.voucherName || null,
      voucherAmount: Number(form.voucherAmount),
      totalPaid: Number(form.totalPaid),
      dueDate: form.dueDate || null,
      paymentMethod: form.paymentMethod || null,
      notes: form.notes || null,
    };
    setSavingId(reg.id);
    if (payment) {
      updateMut.mutate({ id: payment.id, body }, { onSettled: () => setSavingId(null) });
    } else {
      createMut.mutate(body, { onSettled: () => setSavingId(null) });
    }
  }

  if (!auth) return null;

  const allowedBranches = auth.role === "super" ? branches : branches.filter((b) => b.id === auth.branchId);

  return (
    <AdminLayout title="Kelola Pembayaran Siswa">
      {/* ── Header ── */}
      <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
        <div>
          <h1 className="text-lg font-bold leading-tight">Kelola Pembayaran Siswa</h1>
          <p className="text-xs text-muted-foreground mt-0.5">Kelola pembayaran, voucher, dan cetak kwitansi siswa</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Button variant="outline" size="sm" className="h-9 gap-1.5 text-xs" onClick={refetchAll}>
            <RefreshCw className="w-3.5 h-3.5" /> Refresh Data
          </Button>

          <Popover open={downloadOpen} onOpenChange={setDownloadOpen}>
            <PopoverTrigger asChild>
              <Button size="sm" className="h-9 gap-1.5 text-xs" style={{ background: "linear-gradient(135deg,#c8102e,#a00d24)" }}>
                <Download className="w-3.5 h-3.5" /> Download Data <ChevronDown className="w-3 h-3" />
              </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="p-0 w-auto">
              <DownloadPanel regsWithPay={displayed} branches={allowedBranches} onClose={() => setDownloadOpen(false)} />
            </PopoverContent>
          </Popover>

          {auth.role !== "marketing" && (
            <Button variant="outline" size="sm" className="h-9 gap-1.5 text-xs">
              <Building2 className="w-3.5 h-3.5" /> Laporan Cabang
            </Button>
          )}
        </div>
      </div>

      {/* ── Search + Filters ── */}
      <div className="flex flex-wrap gap-2 mb-3">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
          <Input
            placeholder="Cari nama siswa, kode voucher, nama voucher, HP..."
            className="pl-8 h-9 text-xs"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        {auth.role === "super" && (
          <Select value={filterBranch} onValueChange={setFilterBranch}>
            <SelectTrigger className="h-9 w-36 text-xs"><SelectValue placeholder="Semua Cabang" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Cabang</SelectItem>
              {branches.map((b) => <SelectItem key={b.id} value={String(b.id)}>{b.name}</SelectItem>)}
            </SelectContent>
          </Select>
        )}
        <Select value={filterProgram} onValueChange={setFilterProgram}>
          <SelectTrigger className="h-9 w-32 text-xs"><SelectValue placeholder="Semua Program" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua Program</SelectItem>
            <SelectItem value="Reguler">Reguler</SelectItem>
            <SelectItem value="Intensif">Intensif</SelectItem>
          </SelectContent>
        </Select>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="h-9 w-32 text-xs"><SelectValue placeholder="Semua Status" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua Status</SelectItem>
            <SelectItem value="Cicilan">Cicilan</SelectItem>
            <SelectItem value="Lunas">Lunas</SelectItem>
            <SelectItem value="Menunggak">Menunggak</SelectItem>
          </SelectContent>
        </Select>
        <Input type="date" className="h-9 w-36 text-xs" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
        <Input type="date" className="h-9 w-36 text-xs" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
      </div>

      {/* ── Tabs ── */}
      <div className="flex gap-2 mb-5">
        {TAB_LABELS.map((t) => {
          const isActive = tab === t;
          return (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                isActive
                  ? "text-white border-transparent"
                  : "border-border text-muted-foreground hover:text-foreground hover:border-foreground/30"
              }`}
              style={isActive ? { background: "linear-gradient(135deg,#c8102e,#a00d24)" } : {}}
            >
              {t}
              <span className={`inline-flex items-center justify-center w-5 h-5 rounded-full text-[10px] font-bold ${
                isActive ? "bg-white/20 text-white" : "bg-muted text-muted-foreground"
              }`}>
                {tabCounts[t]}
              </span>
            </button>
          );
        })}
      </div>

      {/* ── Cards ── */}
      {displayed.length === 0 ? (
        <Card>
          <CardContent className="p-10 text-center text-muted-foreground">
            <p className="text-sm">Tidak ada data.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {displayed.map(({ reg, payment }, i) => (
            <PaymentCard
              key={reg.id}
              index={i + 1}
              reg={reg}
              payment={payment}
              isOpen={expanded === reg.id}
              onToggle={() => setExpanded(expanded === reg.id ? null : reg.id)}
              auth={auth}
              onSave={(form) => handleSave(reg, payment, form)}
              onDelete={() => {
                if (payment && confirm("Hapus data pembayaran ini?")) deleteMut.mutate(payment.id);
              }}
              saving={savingId === reg.id}
            />
          ))}
        </div>
      )}

      {/* ── Footer count ── */}
      {displayed.length > 0 && (
        <p className="text-xs text-muted-foreground mt-4">Total {displayed.length} siswa</p>
      )}
    </AdminLayout>
  );
}

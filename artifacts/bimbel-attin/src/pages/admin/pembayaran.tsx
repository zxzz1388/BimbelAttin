import { useState, useMemo, useRef, useEffect, type ReactNode } from "react";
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
  ChevronDown, ChevronUp, Copy, Download, FileText, History,
  MessageSquare, Plus, Printer, RefreshCw, Search, Send, Trash2,
  Building2, CheckSquare, Square,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

/* ─────────────────────── Types ─────────────────────── */
type RegRow = {
  id: number; name: string; phone: string; parentPhone?: string | null; email?: string | null;
  school?: string | null; grade?: string | null; program: string; branch: string;
  branchId?: number | null; status: string; discCode?: string | null;
  discPct: number; createdAt: string;
};

type PaymentRow = {
  id: number; registrationId: number; invoiceNo: string; programCost: number;
  voucherCode?: string | null; voucherName?: string | null; voucherAmount: number;
  totalPaid: number; dueDate?: string | null; paymentMethod?: string | null;
  notes?: string | null; status: string; createdAt: string; updatedAt: string;
  regName?: string | null; regPhone?: string | null; regBranch?: string | null;
  regBranchId?: number | null; regDiscCode?: string | null;
};

type HistoryEntry = {
  id: number; paymentId: number; registrationId: number; kwitansiNo: string;
  amount: number; paymentMethod: string | null; notes: string | null;
  installmentNo: number; createdAt: string;
};

type ConfigForm = {
  programCost: string; voucherCode: string; voucherName: string;
  voucherAmount: string; dueDate: string; paymentMethod: string; notes: string;
};

/* ─────────────────────── Utils ─────────────────────── */
function terbilang(n: number): string {
  if (n === 0) return "nol";
  const s = ["","satu","dua","tiga","empat","lima","enam","tujuh","delapan","sembilan",
    "sepuluh","sebelas","dua belas","tiga belas","empat belas","lima belas","enam belas",
    "tujuh belas","delapan belas","sembilan belas"];
  const p = ["","","dua puluh","tiga puluh","empat puluh","lima puluh",
    "enam puluh","tujuh puluh","delapan puluh","sembilan puluh"];
  if (n < 20) return s[n]!;
  if (n < 100) return p[Math.floor(n/10)]! + (n%10 ? " "+s[n%10]! : "");
  if (n < 200) return "seratus"+(n%100?" "+terbilang(n%100):"");
  if (n < 1000) return s[Math.floor(n/100)]!+" ratus"+(n%100?" "+terbilang(n%100):"");
  if (n < 2000) return "seribu"+(n%1000?" "+terbilang(n%1000):"");
  if (n < 1_000_000) return terbilang(Math.floor(n/1000))+" ribu"+(n%1000?" "+terbilang(n%1000):"");
  if (n < 1_000_000_000) return terbilang(Math.floor(n/1_000_000))+" juta"+(n%1_000_000?" "+terbilang(n%1_000_000):"");
  return terbilang(Math.floor(n/1_000_000_000))+" miliar"+(n%1_000_000_000?" "+terbilang(n%1_000_000_000):"");
}
function toTerbilang(n: number): string {
  if (n===0) return "Nol Rupiah";
  const w = terbilang(n);
  return w.charAt(0).toUpperCase()+w.slice(1)+" Rupiah";
}
function formatRp(n: number) { return "Rp "+n.toLocaleString("id-ID"); }
function formatDate(d?: string|null) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("id-ID",{day:"2-digit",month:"2-digit",year:"numeric"});
}
function formatDateLong(d: string) {
  return new Date(d).toLocaleDateString("id-ID",{day:"2-digit",month:"long",year:"numeric"});
}
function payStatusBadge(s: string) {
  if (s==="Lunas") return <Badge className="bg-green-600 text-white text-[10px] px-2">Lunas</Badge>;
  if (s==="Menunggak") return <Badge variant="destructive" className="text-[10px] px-2">Menunggak</Badge>;
  return <Badge className="bg-yellow-600 text-white text-[10px] px-2">Cicilan</Badge>;
}
function regStatusBadge(s: string) {
  if (s==="Disetujui") return <Badge className="bg-green-600 text-white text-[10px] px-2">Disetujui</Badge>;
  if (s==="Ditolak") return <Badge variant="destructive" className="text-[10px] px-2">Ditolak</Badge>;
  return <Badge variant="secondary" className="text-[10px] px-2">Baru</Badge>;
}
function buildWaPenagihanMsg(reg: RegRow, payment: PaymentRow, remaining: number, target: "siswa"|"orangtua") {
  const sapaan = target === "orangtua"
    ? `Yth. Bapak/Ibu Orang Tua/Wali dari ${reg.name}`
    : `Yth. Sdr/i ${reg.name}`;
  return `${sapaan},\n\nDengan hormat, kami dari Bimbel Attin Indonesia bermaksud menyampaikan informasi tagihan pembayaran bimbingan belajar dengan rincian sebagai berikut:\n\nNama Siswa: ${reg.name}\nKelas: ${reg.grade??"—"}\nProgram: ${reg.program}\nCabang: ${reg.branch.toUpperCase()}\nNo. Invoice/Kwitansi: ${payment.invoiceNo}\nBiaya Program: ${formatRp(payment.programCost)}\nTotal Dibayar: ${formatRp(payment.totalPaid)}\nSisa Pembayaran: ${formatRp(remaining)}\nJatuh Tempo: ${formatDate(payment.dueDate)}\n\nKami mohon kesediaan Bapak/Ibu/Sdr untuk dapat menyelesaikan sisa pembayaran tersebut sesuai dengan jadwal yang telah ditentukan, guna mendukung kelancaran proses pembelajaran.\n\nApabila pembayaran telah dilakukan, mohon konfirmasi kepada admin cabang agar dapat segera kami perbarui pada sistem kami.\n\nAtas perhatian dan kerja sama yang diberikan, kami sampaikan terima kasih.\n\nHormat kami,\nAdmin Bimbel Attin Indonesia`;
}
function buildWaReceiptMsg(reg: RegRow, entry: HistoryEntry, remaining: number, target: "siswa"|"orangtua") {
  const sapaan = target === "orangtua"
    ? `Yth. Bapak/Ibu Orang Tua/Wali dari ${reg.name}`
    : `Yth. Sdr/i ${reg.name}`;
  const statusLunas = remaining <= 0;
  return `${sapaan},\n\nDengan hormat, kami dari Bimbel Attin Indonesia menyampaikan konfirmasi dan bukti pembayaran bimbingan belajar dengan rincian sebagai berikut:\n\nNo. Kwitansi: ${entry.kwitansiNo}\nTanggal Pembayaran: ${formatDateLong(entry.createdAt)}\nNama Siswa: ${reg.name}\nKelas: ${reg.grade??"—"}\nProgram: ${reg.program}\nCabang: ${reg.branch.toUpperCase()}\nPembayaran Ke: ${entry.installmentNo}\nMetode Pembayaran: ${entry.paymentMethod??"—"}\nJumlah Dibayar: ${formatRp(entry.amount)}\nSisa Pembayaran: ${formatRp(remaining)}\nStatus: ${statusLunas ? "LUNAS" : "CICILAN"}\n\nBukti pembayaran ini merupakan konfirmasi resmi dari kami dan mohon untuk disimpan sebagai bukti transaksi yang sah.\n\nAtas kepercayaan Bapak/Ibu/Sdr kepada Bimbel Attin Indonesia, kami sampaikan terima kasih.\n\nHormat kami,\nAdmin Bimbel Attin Indonesia`;
}
function buildWaUrl(phone: string, msg: string) {
  const clean = phone.replace(/\D/g,"").replace(/^0/,"62");
  return `https://wa.me/${clean}?text=${encodeURIComponent(msg)}`;
}
function openWaTo(reg: RegRow, msg: (target: "siswa"|"orangtua") => string, target: "siswa"|"orangtua"|"keduanya") {
  if (target !== "orangtua" && reg.phone) window.open(buildWaUrl(reg.phone, msg("siswa")), "_blank");
  if (target !== "siswa" && reg.parentPhone) window.open(buildWaUrl(reg.parentPhone, msg("orangtua")), "_blank");
}

function printKwitansi(reg: RegRow, payment: PaymentRow, entry: HistoryEntry, remaining: number) {
  const logoUrl = `${window.location.origin}${BASE}/logo-attin.jpg`;
  const tanggal = formatDateLong(entry.createdAt);
  const terbilangText = toTerbilang(entry.amount);
  const now = new Date();
  const tahunAjaran = `${now.getFullYear()}/${now.getFullYear()+1}`;
  const dueDisplay = payment.dueDate
    ? new Date(payment.dueDate).toLocaleDateString("id-ID",{day:"2-digit",month:"long",year:"numeric"})
    : "—";
  const qrData = encodeURIComponent(entry.kwitansiNo);

  const html = `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<title>Kwitansi ${entry.kwitansiNo}</title>
<style>
@page{size:A5 landscape;margin:8mm}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:Arial,sans-serif;font-size:9.5px;color:#111;background:#fff}
.wrap{border:2px solid #c8102e}
.hdr{display:flex;align-items:stretch;border-bottom:2px solid #c8102e}
.hdr-brand{display:flex;align-items:center;gap:10px;padding:10px 14px;border-right:2px solid #c8102e;min-width:195px}
.hdr-brand img{width:58px;height:58px;object-fit:contain}
.hdr-brand-txt h1{font-size:16px;font-weight:900;color:#c8102e;line-height:1.1}
.hdr-brand-txt h2{font-size:8.5px;color:#666;font-weight:400}
.hdr-brand-txt p{font-size:7.5px;color:#555;margin-top:5px;line-height:1.8}
.hdr-title{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:10px;border-right:2px solid #c8102e}
.hdr-title h1{font-size:27px;font-weight:900;color:#c8102e;letter-spacing:3px}
.htl{height:2px;width:75%;background:linear-gradient(90deg,#c8102e,#d4a017);margin:3px 0}
.hdr-title p{font-size:9px;color:#555;letter-spacing:2px;font-weight:600}
.hdr-inv{padding:10px 12px;border-right:2px solid #c8102e;display:flex;flex-direction:column;justify-content:space-between;min-width:150px}
.inv-box{border:1.5px solid #c8102e;border-radius:3px;padding:3px 8px;margin-top:2px}
.il{font-size:7.5px;color:#888}
.iv{font-size:10px;font-weight:700;color:#c8102e;font-family:monospace}
.idt{margin-top:5px}
.idl{font-size:7.5px;color:#888}
.idv{font-size:12px;font-weight:700}
.hdr-qr{padding:8px 10px;display:flex;flex-direction:column;align-items:center;justify-content:center;min-width:95px}
.ql{font-size:7px;font-weight:700;color:#c8102e;text-align:center;letter-spacing:0.5px;margin-bottom:4px}
.qr-img{width:65px;height:65px}
.qc{font-size:6.5px;color:#888;text-align:center;margin-top:3px;line-height:1.5}
.body{display:grid;grid-template-columns:1fr 1fr 1.15fr}
.bs{padding:8px 10px;border-right:1px solid #ddd}
.bs:last-child{border-right:none}
.bsh{background:#c8102e;color:#fff;font-size:8.5px;font-weight:700;letter-spacing:1px;text-align:center;padding:4px 8px;margin:-8px -10px 8px}
.fr{display:flex;gap:4px;margin-bottom:4.5px;font-size:9px}
.fl{color:#666;min-width:56px;flex-shrink:0}
.fc{color:#555}
.fv{font-weight:700}
.rr{display:flex;justify-content:space-between;padding:3px 0;border-bottom:1px dotted #eee;font-size:9.5px}
.rr:last-child{border-bottom:none}
.sisa{color:#c8102e!important;font-weight:700!important;border-top:1px solid #eee;padding-top:5px!important}
.tbw{display:flex;align-items:stretch;border-top:1.5px solid #ddd}
.tbh{background:#c8102e;color:#fff;font-size:8px;font-weight:700;letter-spacing:1.5px;padding:0 12px;display:flex;align-items:center;white-space:nowrap}
.tbt{flex:1;padding:7px 14px;font-style:italic;font-size:14px;font-family:Georgia,serif;border:2px solid #d4a017;margin:5px;background:#fffdf5;color:#333}
.strow{display:flex;gap:10px;padding:8px 12px;border-top:1.5px solid #ddd;align-items:center}
.stico{width:26px;height:26px;background:#c8102e;border-radius:4px;display:flex;align-items:center;justify-content:center;flex-shrink:0}
.stb{border:1.5px solid #ddd;border-radius:4px;padding:4px 14px;background:#f9f9f9}
.stbl{font-size:7px;color:#888;font-weight:700;letter-spacing:.5px}
.stbv{font-size:18px;font-weight:900;color:#c8102e}
.stbd{border-color:#d4a017;background:#fffdf0}
.stbd .stbl{color:#d4a017}
.stbd .stbv{font-size:12px;color:#111}
.botrow{display:grid;grid-template-columns:1fr 1fr 1fr;border-top:1.5px solid #ddd}
.bc{padding:8px 12px;border-right:1px solid #ddd;display:flex;gap:8px;align-items:flex-start}
.bc:last-child{border-right:none;flex-direction:column;align-items:center}
.bico{width:30px;height:30px;border-radius:50%;border:1.5px solid rgba(200,16,46,.25);background:rgba(200,16,46,.06);display:flex;align-items:center;justify-content:center;flex-shrink:0;font-size:14px}
.bih{font-size:7.5px;font-weight:700;color:#c8102e;letter-spacing:.5px}
.biv{font-size:10px;font-weight:600;margin-top:1px}
.sigb{text-align:center}
.sigb p{font-size:8px;color:#666;margin-bottom:6px}
.sigstamp{width:50px;height:50px;object-fit:contain;opacity:.45;margin:0 auto 4px;display:block}
.sigl{width:110px;border-top:1.5px solid #333;margin:0 auto 3px;padding-top:3px;text-align:center}
.sn{font-size:11px;font-weight:700}
.st{font-size:8.5px;color:#888}
.footer{background:#f5f5f5;border-top:3px solid #c8102e;display:grid;grid-template-columns:1fr 1fr 1fr}
.fc2{padding:6px 12px;display:flex;align-items:center;gap:7px;font-size:8.5px;color:#555;border-right:1px solid #ddd}
.fc2:last-child{border-right:none}
.fi{font-size:16px;flex-shrink:0}
@media print{body{margin:0}.wrap{border:none}}
</style>
</head>
<body>
<div class="wrap">
<div class="hdr">
  <div class="hdr-brand">
    <img src="${logoUrl}" onerror="this.style.display='none'" alt="logo"/>
    <div class="hdr-brand-txt">
      <h1>BIMBEL ATTIN</h1>
      <h2>BIMBINGAN BELAJAR</h2>www.attinbimbel.com</div>
  </div>
  <div class="hdr-title">
    <h1>KWITANSI</h1>
    <div class="htl"></div>
    <p>PEMBAYARAN SISWA</p>
  </div>
  <div class="hdr-inv">
    <div><div class="il">No. Kwitansi</div><div class="inv-box"><div class="iv">${entry.kwitansiNo}</div></div></div>
    <div class="idt"><div class="idl">Tanggal</div><div class="idv">${tanggal}</div></div>
  </div>
  <div class="hdr-qr">
    <div class="ql">SCAN UNTUK VERIFIKASI</div>
    <img class="qr-img" src="https://api.qrserver.com/v1/create-qr-code/?size=65x65&data=${qrData}" alt="QR" onerror="this.style.opacity='0'"/>
    <div class="qc">Pindai QR Code untuk<br>memverifikasi keaslian<br>kwitansi ini.</div>
  </div>
</div>
<div class="body" style="border-top:1.5px solid #ddd">
  <div class="bs">
    <div class="bsh">TELAH DITERIMA DARI</div>
    <div class="fr"><span class="fl">Nama Siswa</span><span class="fc">:</span><span class="fv">${reg.name}</span></div>
    <div class="fr"><span class="fl">Sekolah</span><span class="fc">:</span><span class="fv">${reg.school??"—"}</span></div>
    <div class="fr"><span class="fl">Kelas</span><span class="fc">:</span><span class="fv">${reg.grade??"—"}</span></div>
    <div class="fr"><span class="fl">Cabang</span><span class="fc">:</span><span class="fv">${reg.branch.toUpperCase()}</span></div>
    <div class="fr"><span class="fl">No. HP</span><span class="fc">:</span><span class="fv">${reg.phone}</span></div>
  </div>
  <div class="bs">
    <div class="bsh">UNTUK PEMBAYARAN</div>
    <div class="fr"><span class="fl">Program</span><span class="fc">:</span><span class="fv">${reg.program.toUpperCase()}</span></div>
    <div class="fr"><span class="fl">Periode</span><span class="fc">:</span><span class="fv">TAHUN AJARAN ${tahunAjaran}</span></div>
    <div class="fr"><span class="fl">Keterangan</span><span class="fc">:</span><span class="fv">${entry.notes||"Cicilan Ke-"+entry.installmentNo}</span></div>
  </div>
  <div class="bs">
    <div class="bsh">RINCIAN PEMBAYARAN</div>
    <div class="rr"><span>Biaya Program</span><span>${formatRp(payment.programCost)}</span></div>
    <div class="rr"><span>Pembayaran Ke</span><span>${entry.installmentNo}</span></div>
    <div class="rr"><span>Jumlah Dibayar</span><span>${formatRp(entry.amount)}</span></div>
    <div class="rr sisa"><span><b>Sisa Pembayaran</b></span><span><b>${formatRp(remaining)}</b></span></div>
  </div>
</div>
<div class="tbw">
  <div class="tbh">TERBILANG</div>
  <div class="tbt">${terbilangText}</div>
</div>
<div class="strow">
  <div class="stico"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg></div>
  <div class="stb"><div class="stbl">STATUS PEMBAYARAN</div><div class="stbv">${payment.status.toUpperCase()}</div></div>
  <div class="stb stbd" style="margin-left:8px"><div class="stbl">Jatuh Tempo</div><div class="stbv">${dueDisplay}</div></div>
</div>
<div class="botrow">
  <div class="bc">
    <div class="bico">🏦</div>
    <div><div class="bih">METODE PEMBAYARAN</div><div class="biv">${entry.paymentMethod||payment.paymentMethod||"—"}</div></div>
  </div>
  <div class="bc">
    <div class="bico">📋</div>
    <div><div class="bih">KETERANGAN</div><div class="biv">${entry.notes||"Cicilan Ke-"+entry.installmentNo}</div></div>
  </div>
  <div class="bc">
    <div class="sigb">
      <p>Hormat Kami,</p>
      <img src="${logoUrl}" class="sigstamp" onerror="this.style.display='none'" alt=""/>
      <div class="sigl"><div </div>Admin Bimbel Attin</div></div>
    </div>
  </div>
</div>
<div class="footer">
  <div class="fc2"><span class="fi">👫</span><div>Terima kasih atas kepercayaan Anda kepada Bimbel Attin. Semangat belajar, raih prestasi gemilang!</div></div>
  <div class="fc2"><span class="fi">💬</span><div><b>Butuh Bantuan?</b><br>Hubungi Admin Attin<br></div></div>
  <div class="fc2"><span class="fi">📄</span><div>Simpan kwitansi ini sebagai bukti pembayaran yang sah.</div></div>
</div>
</div>
<script>window.onload=()=>window.print();</script>
</body>
</html>`;
  const w = window.open("","_blank");
  if (w) { w.document.write(html); w.document.close(); }
}

function defaultConfigForm(payment?: PaymentRow, reg?: RegRow): ConfigForm {
  return {
    programCost: String(payment?.programCost ?? ""),
    voucherCode: payment?.voucherCode ?? reg?.discCode ?? "",
    voucherName: payment?.voucherName ?? "",
    voucherAmount: String(payment?.voucherAmount ?? reg?.discPct ?? 0),
    dueDate: payment?.dueDate ?? "",
    paymentMethod: payment?.paymentMethod ?? "Transfer Bank",
    notes: payment?.notes ?? "",
  };
}

const TAB_LABELS = ["Semua","Disetujui","Baru","Ditolak"] as const;
type Tab = typeof TAB_LABELS[number];
const METHODS = ["Transfer Bank","Tunai","QRIS","Lainnya"];

/* ─────────────────────── Download Panel ─────────────────────── */
type DownloadOpts = {
  types: string[]; branchId: string; program: string;
  payStatus: string; dateFrom: string; dateTo: string; format: "csv"|"excel";
};

function DownloadPanel({ regsWithPay, branches, onClose }: {
  regsWithPay: Array<{reg:RegRow;payment?:PaymentRow}>;
  branches: Array<{id:number;name:string}>;
  onClose: () => void;
}) {
  const [opts, setOpts] = useState<DownloadOpts>({
    types: ["Semua Siswa","Data Pembayaran"],
    branchId: "all", program: "all", payStatus: "all",
    dateFrom: "", dateTo: "", format: "csv",
  });

  function toggle(type: string) {
    setOpts((o) => ({
      ...o,
      types: o.types.includes(type) ? o.types.filter((t) => t!==type) : [...o.types, type],
    }));
  }

  async function download() {
    let rows = regsWithPay;
    if (opts.branchId!=="all") rows = rows.filter((r) => String(r.reg.branchId)===opts.branchId);
    if (opts.program!=="all") rows = rows.filter((r) => r.reg.program===opts.program);
    if (opts.payStatus!=="all") rows = rows.filter((r) => r.payment?.status===opts.payStatus);
    const headers = ["Nama","No. HP","No. HP Orang Tua","Sekolah","Kelas","Program","Cabang","Status Daftar","Kode Voucher","Biaya Program","Voucher","Dibayar","Sisa","Status Bayar","Jatuh Tempo"];
    const dataRows = rows.map(({ reg, payment }) => {
      const rem = payment ? Math.max(0, payment.programCost - payment.voucherAmount - payment.totalPaid) : 0;
      return [
        reg.name, reg.phone, reg.parentPhone??"", reg.school??"", reg.grade??"", reg.program, reg.branch, reg.status,
        payment?.voucherCode??"", payment?.programCost??"", payment?.voucherAmount??"",
        payment?.totalPaid??"", rem, payment?.status??"", payment?.dueDate??"",
      ];
    });
    const filename = `data_siswa_${new Date().toISOString().slice(0,10)}`;
    if (opts.format === "excel") {
      const XLSX = await import("xlsx");
      const ws = XLSX.utils.aoa_to_sheet([headers, ...dataRows]);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Data Siswa");
      XLSX.writeFile(wb, `${filename}.xlsx`);
    } else {
      const csv = [headers,...dataRows].map((r) => r.map((c) => `"${c??""}"`).join(",")).join("\n");
      const a = document.createElement("a");
      a.href = "data:text/csv;charset=utf-8,"+encodeURIComponent("\uFEFF"+csv);
      a.download = `${filename}.csv`;
      a.click();
    }
    onClose();
  }

  const TYPE_OPTIONS = ["Semua Siswa","Data Disetujui","Data Baru","Data Ditolak","Data Pembayaran","Data Voucher"];

  return (
    <div className="w-72 p-4 space-y-4 text-sm">
      <h3 className="font-bold text-base">Download Data</h3>
      <div>
        <p className="text-xs text-muted-foreground font-medium mb-2">Pilih Data</p>
        <div className="space-y-1.5">
          {TYPE_OPTIONS.map((t) => (
            <button key={t} onClick={() => toggle(t)} className="flex items-center gap-2 w-full text-left hover:text-foreground text-foreground/80">
              {opts.types.includes(t)
                ? <CheckSquare className="w-4 h-4 text-[#c8102e] shrink-0"/>
                : <Square className="w-4 h-4 text-muted-foreground shrink-0"/>}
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
            <Select value={opts.branchId} onValueChange={(v) => setOpts({...opts,branchId:v})}>
              <SelectTrigger className="h-8 text-xs mt-1"><SelectValue/></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Cabang</SelectItem>
                {branches.map((b) => <SelectItem key={b.id} value={String(b.id)}>{b.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-xs">Program</Label>
            <Select value={opts.program} onValueChange={(v) => setOpts({...opts,program:v})}>
              <SelectTrigger className="h-8 text-xs mt-1"><SelectValue/></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Program</SelectItem>
                <SelectItem value="Reguler">Reguler</SelectItem>
                <SelectItem value="Intensif">Intensif</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-xs">Status Pembayaran</Label>
            <Select value={opts.payStatus} onValueChange={(v) => setOpts({...opts,payStatus:v})}>
              <SelectTrigger className="h-8 text-xs mt-1"><SelectValue/></SelectTrigger>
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
          {(["csv","excel"] as const).map((f) => (
            <button key={f} onClick={() => setOpts({...opts,format:f})} className="flex items-center gap-1.5 text-xs">
              <div className={`w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center ${opts.format===f?"border-[#c8102e]":"border-muted-foreground"}`}>
                {opts.format===f && <div className="w-1.5 h-1.5 rounded-full bg-[#c8102e]"/>}
              </div>
              {f==="csv"?"CSV (.csv)":"Excel (.xlsx)"}
            </button>
          ))}
        </div>
      </div>
      <Button className="w-full h-9 gap-2" style={{background:"linear-gradient(135deg,#c8102e 0%,#a00d24 100%)"}} onClick={download}>
        <Download className="w-4 h-4"/> Download
      </Button>
    </div>
  );
}

/* ─────────────────────── WA Target Menu ─────────────────────── */
function WaTargetMenu({
  reg, onSend, label, icon, className, style, disabled, iconOnly,
}: {
  reg: RegRow; onSend: (target: "siswa"|"orangtua"|"keduanya") => void;
  label?: string; icon?: ReactNode; className?: string; style?: React.CSSProperties;
  disabled?: boolean; iconOnly?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const hasStudent = !!reg.phone;
  const hasParent = !!reg.parentPhone;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        {iconOnly ? (
          <button title={label ?? "Kirim WA"} disabled={disabled}
            className={className ?? "h-7 w-7 rounded-md hover:bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground disabled:opacity-40"}>
            {icon}
          </button>
        ) : (
          <Button size="sm" disabled={disabled} className={className} style={style}>
            {icon}{label}
          </Button>
        )}
      </PopoverTrigger>
      <PopoverContent align="end" className="w-56 p-1.5">
        <p className="text-[10px] uppercase tracking-wider text-muted-foreground px-2 pt-1 pb-1.5">Kirim WA ke</p>
        <button disabled={!hasStudent}
          className="w-full flex items-center gap-2 text-left px-2 py-1.5 rounded-md text-sm hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed"
          onClick={() => { onSend("siswa"); setOpen(false); }}>
          <MessageSquare className="w-3.5 h-3.5 shrink-0"/>
          <span className="flex-1">Siswa {!hasStudent && "(no. HP kosong)"}</span>
        </button>
        <button disabled={!hasParent}
          className="w-full flex items-center gap-2 text-left px-2 py-1.5 rounded-md text-sm hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed"
          onClick={() => { onSend("orangtua"); setOpen(false); }}>
          <MessageSquare className="w-3.5 h-3.5 shrink-0"/>
          <span className="flex-1">Orang Tua {!hasParent && "(no. HP kosong)"}</span>
        </button>
        <button disabled={!hasStudent && !hasParent}
          className="w-full flex items-center gap-2 text-left px-2 py-1.5 rounded-md text-sm hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed"
          onClick={() => { onSend("keduanya"); setOpen(false); }}>
          <Send className="w-3.5 h-3.5 shrink-0"/>
          <span className="flex-1">Siswa &amp; Orang Tua</span>
        </button>
      </PopoverContent>
    </Popover>
  );
}

/* ─────────────────────── Section helpers ─────────────────────── */
function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-center gap-2 my-3">
      <div className="h-px flex-1 bg-border"/>
      <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground px-1">{children}</span>
      <div className="h-px flex-1 bg-border"/>
    </div>
  );
}
function FieldWrap({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="space-y-1">
      <Label className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</Label>
      {children}
    </div>
  );
}

/* ─────────────────────── Payment Card ─────────────────────── */
function PaymentCard({
  index, reg, payment, isOpen, onToggle, auth, onSaveConfig, onDelete, saving,
}: {
  index: number; reg: RegRow; payment?: PaymentRow; isOpen: boolean;
  onToggle: () => void; auth: {role:string};
  onSaveConfig: (form: ConfigForm) => void;
  onDelete: () => void; saving: boolean;
}) {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [configForm, setConfigForm] = useState<ConfigForm>(() => defaultConfigForm(payment, reg));
  const wasOpenRef = useRef(false);

  const [cicilanAmount, setCicilanAmount] = useState("");
  const [cicilanMethod, setCicilanMethod] = useState("Transfer Bank");
  const [cicilanNotes, setCicilanNotes] = useState("");
  const [addingCicilan, setAddingCicilan] = useState(false);

  const { data: history = [], refetch: refetchHistory } = useQuery<HistoryEntry[]>({
    queryKey: ["payment-history", payment?.id],
    queryFn: async () => {
      const r = await fetch(`${BASE}/api/payments/${payment!.id}/history`);
      if (!r.ok) return [];
      return r.json();
    },
    enabled: isOpen && !!payment?.id,
  });

  useEffect(() => {
    if (isOpen && !wasOpenRef.current) {
      setConfigForm(defaultConfigForm(payment, reg));
      setCicilanAmount("");
      setCicilanNotes("");
      setCicilanMethod("Transfer Bank");
    }
    wasOpenRef.current = isOpen;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const programCost = Number(configForm.programCost) || 0;
  const voucherAmt = Number(configForm.voucherAmount) || 0;
  const totalPaid = payment?.totalPaid ?? 0;
  const remaining = Math.max(0, programCost - voucherAmt - totalPaid);
  const hasPay = !!payment;
  const canEdit = hasPay || reg.status === "Disetujui";

  function copy(text: string) { navigator.clipboard.writeText(text).catch(() => {}); }

  async function handleAddCicilan(sendTarget?: "siswa"|"orangtua"|"keduanya") {
    if (!payment) return;
    const amount = Number(cicilanAmount);
    if (!amount || amount <= 0) {
      toast({ title: "Jumlah cicilan harus lebih dari 0", variant: "destructive" });
      return;
    }
    setAddingCicilan(true);
    try {
      const r = await fetch(`${BASE}/api/payments/${payment.id}/history`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount, paymentMethod: cicilanMethod, notes: cicilanNotes || null }),
      });
      if (!r.ok) throw new Error("Gagal");
      const { history: entry, payment: updPay } = await r.json() as { history: HistoryEntry; payment: PaymentRow };
      qc.invalidateQueries({ queryKey: ["payments"] });
      refetchHistory();
      setCicilanAmount("");
      setCicilanNotes("");
      toast({ title: `Cicilan ke-${entry.installmentNo} berhasil disimpan` });
      if (sendTarget) {
        const newRemaining = Math.max(0, programCost - voucherAmt - updPay.totalPaid);
        openWaTo(reg, (t) => buildWaReceiptMsg(reg, entry, newRemaining, t), sendTarget);
      }
    } catch {
      toast({ title: "Gagal menambahkan cicilan", variant: "destructive" });
    } finally {
      setAddingCicilan(false);
    }
  }

  function handleKirimPenagihan(target: "siswa"|"orangtua"|"keduanya") {
    if (!payment) return;
    openWaTo(reg, (t) => buildWaPenagihanMsg(reg, payment, remaining, t), target);
  }

  return (
    <Card className={`overflow-hidden transition-colors ${payment?.status==="Menunggak"?"border-destructive/60":payment?.status==="Lunas"?"border-green-600/40":""}`}>
      <CardContent className="p-0">
        {/* ── Card Header ── */}
        <button className="w-full text-left p-4 flex items-start gap-3 hover:bg-muted/30 transition-colors" onClick={onToggle}>
          <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold shrink-0 mt-0.5"
            style={{background:"linear-gradient(135deg,#c8102e,#a00d24)"}}>
            {index}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-bold text-sm">{reg.name}</span>
              {payment ? payStatusBadge(payment.status) : regStatusBadge(reg.status)}
            </div>
            <p className="text-xs text-muted-foreground mt-0.5 truncate">
              {reg.school??"—"} &bull; {reg.grade??"—"} &bull; Program {reg.program}
            </p>
            <p className="text-xs font-semibold mt-0.5" style={{color:"#c8102e"}}>
              ATTIN {reg.branch.toUpperCase()}
            </p>
          </div>
          <div className="text-right shrink-0 mr-1">
            {payment && (
              <>
                <p className="text-xs text-muted-foreground">Sisa:</p>
                <p className={`font-extrabold text-sm ${remaining>0?"text-[#c8102e]":"text-green-500"}`}>{formatRp(remaining)}</p>
                {payment.dueDate && <p className="text-[10px] text-muted-foreground">JT: {formatDate(payment.dueDate)}</p>}
              </>
            )}
          </div>
          {isOpen ? <ChevronUp className="w-4 h-4 text-muted-foreground shrink-0 mt-1"/> : <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0 mt-1"/>}
        </button>

        {/* ── Expanded ── */}
        <AnimatePresence initial={false}>
          {isOpen && (
            <motion.div key="panel" initial={{height:0,opacity:0}} animate={{height:"auto",opacity:1}}
              exit={{height:0,opacity:0}} transition={{duration:0.22,ease:"easeInOut"}} className="overflow-hidden">
              <div className="px-4 pb-5 pt-2 border-t border-border/60 space-y-3">

                {/* Invoice no */}
                {hasPay && (
                  <div className="flex items-center gap-2 bg-muted/40 rounded-lg px-3 py-2">
                    <FileText className="w-3.5 h-3.5 text-muted-foreground shrink-0"/>
                    <span className="text-xs text-muted-foreground">No. Kwitansi</span>
                    <span className="font-mono text-xs font-bold flex-1 text-center">{payment!.invoiceNo}</span>
                    <button onClick={() => copy(payment!.invoiceNo)} className="text-muted-foreground hover:text-foreground">
                      <Copy className="w-3.5 h-3.5"/>
                    </button>
                  </div>
                )}

                {canEdit ? (
                  <>
                    {/* ── KONFIGURASI TAGIHAN ── */}
                    <SectionLabel>Konfigurasi Tagihan</SectionLabel>
                    <div className="grid sm:grid-cols-2 gap-3">
                      <FieldWrap label="Biaya Program (Rp)">
                        <Input type="number" placeholder="0" className="h-8 text-sm"
                          value={configForm.programCost}
                          onChange={(e) => setConfigForm({...configForm,programCost:e.target.value})}/>
                      </FieldWrap>
                      <FieldWrap label="Kode Voucher">
                        <div className="flex gap-1">
                          <Input className="h-8 text-sm font-mono" placeholder="—"
                            value={configForm.voucherCode}
                            onChange={(e) => setConfigForm({...configForm,voucherCode:e.target.value})}/>
                          {configForm.voucherCode && (
                            <button onClick={() => copy(configForm.voucherCode)} className="text-muted-foreground hover:text-foreground shrink-0">
                              <Copy className="w-3.5 h-3.5"/>
                            </button>
                          )}
                        </div>
                      </FieldWrap>
                      <FieldWrap label="Nilai Voucher (Rp)">
                        <Input type="number" placeholder="0" className="h-8 text-sm"
                          value={configForm.voucherAmount}
                          onChange={(e) => setConfigForm({...configForm,voucherAmount:e.target.value})}/>
                      </FieldWrap>
                      <FieldWrap label="Nama Voucher">
                        <Input className="h-8 text-sm" placeholder="—"
                          value={configForm.voucherName}
                          onChange={(e) => setConfigForm({...configForm,voucherName:e.target.value})}/>
                      </FieldWrap>
                      <FieldWrap label="Jatuh Tempo">
                        <Input type="date" className="h-8 text-sm"
                          value={configForm.dueDate}
                          onChange={(e) => setConfigForm({...configForm,dueDate:e.target.value})}/>
                      </FieldWrap>
                      <FieldWrap label="Metode Bayar (Default)">
                        <Select value={configForm.paymentMethod} onValueChange={(v) => setConfigForm({...configForm,paymentMethod:v})}>
                          <SelectTrigger className="h-8 text-sm"><SelectValue/></SelectTrigger>
                          <SelectContent>{METHODS.map((m) => <SelectItem key={m} value={m}>{m}</SelectItem>)}</SelectContent>
                        </Select>
                      </FieldWrap>
                    </div>
                    <FieldWrap label="Catatan Umum">
                      <Textarea className="text-sm resize-none" rows={2} placeholder="Catatan tagihan..."
                        value={configForm.notes}
                        onChange={(e) => setConfigForm({...configForm,notes:e.target.value})}/>
                    </FieldWrap>

                    {/* Totals */}
                    <div className="grid grid-cols-2 gap-2">
                      <div className="bg-muted/40 rounded-lg px-3 py-2 flex justify-between items-center">
                        <span className="text-xs text-muted-foreground">Total Dibayar</span>
                        <span className="font-bold text-sm text-green-500">{formatRp(totalPaid)}</span>
                      </div>
                      <div className="bg-muted/40 rounded-lg px-3 py-2 flex justify-between items-center">
                        <span className="text-xs text-muted-foreground">Sisa Tagihan</span>
                        <span className={`font-extrabold text-sm ${remaining>0?"text-[#c8102e]":"text-green-500"}`}>{formatRp(remaining)}</span>
                      </div>
                    </div>
                    <p className="text-[10px] text-muted-foreground flex items-center gap-1">
                      <span className="text-[#d4a017]">ℹ</span>
                      Sisa = Biaya Program − Nilai Voucher − Total Dibayar (otomatis dari cicilan)
                    </p>

                    <Button className="w-full h-9 gap-1.5 text-xs font-bold"
                      style={{background:"linear-gradient(135deg,#1d4ed8,#1e40af)"}}
                      disabled={saving || !configForm.programCost}
                      onClick={() => onSaveConfig(configForm)}>
                      <FileText className="w-3.5 h-3.5"/>
                      {saving ? "Menyimpan..." : hasPay ? "Simpan Konfigurasi" : "Buat Tagihan"}
                    </Button>

                    {/* ── TAMBAH CICILAN ── */}
                    {hasPay && (
                      <>
                        <SectionLabel>Tambah Cicilan</SectionLabel>
                        <div className="grid sm:grid-cols-2 gap-3">
                          <FieldWrap label="Jumlah Bayar (Rp)">
                            <Input type="number" placeholder="0" className="h-9 text-base font-bold"
                              value={cicilanAmount}
                              onChange={(e) => setCicilanAmount(e.target.value)}/>
                          </FieldWrap>
                          <FieldWrap label="Metode Pembayaran">
                            <Select value={cicilanMethod} onValueChange={setCicilanMethod}>
                              <SelectTrigger className="h-9 text-sm"><SelectValue/></SelectTrigger>
                              <SelectContent>{METHODS.map((m) => <SelectItem key={m} value={m}>{m}</SelectItem>)}</SelectContent>
                            </Select>
                          </FieldWrap>
                        </div>
                        <FieldWrap label="Keterangan Cicilan (Opsional)">
                          <Input className="h-8 text-sm" placeholder="misal: DP, Cicilan 1, Pelunasan..."
                            value={cicilanNotes}
                            onChange={(e) => setCicilanNotes(e.target.value)}/>
                        </FieldWrap>
                        <div className="flex gap-2 flex-wrap">
                          {remaining > 0 && (reg.phone || reg.parentPhone) && (
                            <WaTargetMenu reg={reg} onSend={handleKirimPenagihan}
                              icon={<Send className="w-3.5 h-3.5"/>} label="Kirim Penagihan"
                              className="h-9 gap-1.5 text-xs border border-orange-500/50 text-orange-400 hover:bg-orange-500/10 bg-transparent"/>
                          )}
                          <Button size="sm" className="h-9 gap-1.5 text-xs flex-1"
                            style={{background:"linear-gradient(135deg,#16a34a,#15803d)"}}
                            disabled={addingCicilan || !cicilanAmount}
                            onClick={() => handleAddCicilan()}>
                            <Plus className="w-3.5 h-3.5"/>
                            {addingCicilan ? "Menyimpan..." : "Tambah Cicilan"}
                          </Button>
                          {(reg.phone || reg.parentPhone) && (
                            <WaTargetMenu reg={reg} onSend={(t) => handleAddCicilan(t)}
                              icon={<MessageSquare className="w-3.5 h-3.5"/>}
                              label={addingCicilan ? "..." : "Simpan & Kirim WA"}
                              disabled={addingCicilan || !cicilanAmount}
                              className="h-9 gap-1.5 text-xs flex-1"
                              style={{background:"linear-gradient(135deg,#25D366,#128C7E)"}}/>
                          )}
                        </div>
                      </>
                    )}

                    {/* ── RIWAYAT CICILAN ── */}
                    {hasPay && (
                      <>
                        <SectionLabel>
                          Riwayat Cicilan {history.length > 0 && `(${history.length})`}
                        </SectionLabel>
                        {history.length === 0 ? (
                          <div className="text-center py-4 text-muted-foreground text-xs">
                            <History className="w-7 h-7 mx-auto mb-2 opacity-25"/>
                            <p>Belum ada cicilan tercatat.</p>
                            <p className="mt-0.5">Gunakan form di atas untuk menambahkan cicilan.</p>
                          </div>
                        ) : (
                          <div className="space-y-2">
                            {history.map((entry) => {
                              const entryRemaining = Math.max(0, (payment?.programCost??0) - (payment?.voucherAmount??0) - (payment?.totalPaid??0));
                              return (
                                <div key={entry.id} className="rounded-lg border border-border/60 bg-muted/20 px-3 py-2.5">
                                  <div className="flex items-start justify-between gap-2">
                                    <div className="flex-1 min-w-0">
                                      <div className="flex items-center gap-2 flex-wrap mb-0.5">
                                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-primary/10 text-primary">
                                          Cicilan ke-{entry.installmentNo}
                                        </span>
                                        <span className="font-bold text-sm text-green-500">{formatRp(entry.amount)}</span>
                                      </div>
                                      <p className="font-mono text-[10px] text-muted-foreground">{entry.kwitansiNo}</p>
                                      <p className="text-[10px] text-muted-foreground mt-0.5">
                                        {formatDateLong(entry.createdAt)} &bull; {entry.paymentMethod??"—"}
                                        {entry.notes ? ` — ${entry.notes}` : ""}
                                      </p>
                                    </div>
                                    <div className="flex gap-1 shrink-0">
                                      <button title="Cetak Kwitansi"
                                        className="h-7 w-7 rounded-md hover:bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground"
                                        onClick={() => printKwitansi(reg, payment!, entry, entryRemaining)}>
                                        <Printer className="w-3.5 h-3.5"/>
                                      </button>
                                      {(reg.phone || reg.parentPhone) && (
                                        <WaTargetMenu reg={reg} iconOnly label="Kirim WA Bukti"
                                          icon={<MessageSquare className="w-3.5 h-3.5"/>}
                                          onSend={(t) => openWaTo(reg, (tt) => buildWaReceiptMsg(reg, entry, entryRemaining, tt), t)}/>
                                      )}
                                      <button title="Salin No. Kwitansi"
                                        className="h-7 w-7 rounded-md hover:bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground"
                                        onClick={() => copy(entry.kwitansiNo)}>
                                        <Copy className="w-3.5 h-3.5"/>
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </>
                    )}

                    {/* ── Delete ── */}
                    {auth.role === "super" && hasPay && (
                      <div className="pt-1">
                        <Button variant="outline" size="sm"
                          className="w-full h-8 gap-1.5 text-xs border-destructive/50 text-destructive hover:bg-destructive/10"
                          onClick={onDelete}>
                          <Trash2 className="w-3.5 h-3.5"/> Hapus Data Pembayaran
                        </Button>
                      </div>
                    )}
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
  const [expanded, setExpanded] = useState<number|null>(null);
  const [downloadOpen, setDownloadOpen] = useState(false);
  const [savingId, setSavingId] = useState<number|null>(null);

  const regParams: ListRegistrationsParams = useMemo(() => {
    if (!auth) return {};
    if (auth.role==="branch" && auth.branchId) return { branchId: auth.branchId };
    if (auth.role==="marketing" && auth.discCode) return { discCode: auth.discCode };
    if (filterBranch!=="all") return { branchId: Number(filterBranch) };
    return {};
  }, [auth, filterBranch]);

  const { data: regs = [], refetch: refetchRegs } = useListRegistrations(regParams);

  const { data: payments = [], refetch: refetchPay } = useQuery<PaymentRow[]>({
    queryKey: ["payments"],
    queryFn: async () => fetch(`${BASE}/api/payments`).then((r) => r.json()),
    enabled: !!auth,
  });

  function refetchAll() {
    refetchRegs(); refetchPay();
    toast({ title: "Data diperbarui" });
  }

  const payMap = useMemo(() => {
    const m = new Map<number,PaymentRow>();
    for (const p of payments) m.set(p.registrationId, p);
    return m;
  }, [payments]);

  const regsWithPay = useMemo(
    () => (regs as RegRow[]).map((reg) => ({ reg, payment: payMap.get(reg.id) })),
    [regs, payMap]
  );

  const tabCounts = useMemo(() => ({
    Semua: regsWithPay.length,
    Disetujui: regsWithPay.filter((r) => r.reg.status==="Disetujui").length,
    Baru: regsWithPay.filter((r) => r.reg.status==="Baru").length,
    Ditolak: regsWithPay.filter((r) => r.reg.status==="Ditolak").length,
  }), [regsWithPay]);

  const displayed = useMemo(() => {
    let rows = regsWithPay;
    if (tab!=="Semua") rows = rows.filter((r) => r.reg.status===tab);
    if (filterProgram!=="all") rows = rows.filter((r) => r.reg.program===filterProgram);
    if (filterStatus!=="all") rows = rows.filter((r) => r.payment?.status===filterStatus);
    if (dateFrom) rows = rows.filter((r) => r.reg.createdAt>=dateFrom);
    if (dateTo) rows = rows.filter((r) => r.reg.createdAt<=dateTo+"T23:59:59");
    if (search.trim()) {
      const q = search.toLowerCase();
      rows = rows.filter((r) =>
        r.reg.name.toLowerCase().includes(q) ||
        r.reg.phone.toLowerCase().includes(q) ||
        (r.payment?.invoiceNo??"").toLowerCase().includes(q) ||
        (r.reg.school??"").toLowerCase().includes(q)
      );
    }
    return rows;
  }, [regsWithPay, tab, filterProgram, filterStatus, dateFrom, dateTo, search]);

  const createMut = useMutation({
    mutationFn: async (body: Record<string,unknown>) => {
      const r = await fetch(`${BASE}/api/payments`, {
        method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify(body),
      });
      if (!r.ok) throw new Error("Gagal");
      return r.json();
    },
    onSuccess: () => { qc.invalidateQueries({queryKey:["payments"]}); toast({title:"Tagihan dibuat"}); },
    onError: () => toast({title:"Gagal membuat tagihan",variant:"destructive"}),
  });

  const updateMut = useMutation({
    mutationFn: async ({ id, body }: {id:number;body:Record<string,unknown>}) => {
      const r = await fetch(`${BASE}/api/payments/${id}`, {
        method:"PATCH", headers:{"Content-Type":"application/json"}, body:JSON.stringify(body),
      });
      if (!r.ok) throw new Error("Gagal");
      return r.json();
    },
    onSuccess: () => { qc.invalidateQueries({queryKey:["payments"]}); toast({title:"Konfigurasi disimpan"}); },
    onError: () => toast({title:"Gagal menyimpan",variant:"destructive"}),
  });

  const deleteMut = useMutation({
    mutationFn: async (id: number) => { await fetch(`${BASE}/api/payments/${id}`,{method:"DELETE"}); },
    onSuccess: () => { qc.invalidateQueries({queryKey:["payments"]}); toast({title:"Tagihan dihapus"}); },
  });

  function handleSaveConfig(reg: RegRow, payment: PaymentRow|undefined, form: ConfigForm) {
    const body = {
      registrationId: reg.id,
      programCost: Number(form.programCost),
      voucherCode: form.voucherCode || null,
      voucherName: form.voucherName || null,
      voucherAmount: Number(form.voucherAmount),
      dueDate: form.dueDate || null,
      paymentMethod: form.paymentMethod || null,
      notes: form.notes || null,
    };
    setSavingId(reg.id);
    if (payment) {
      updateMut.mutate({id:payment.id,body},{onSettled:()=>setSavingId(null)});
    } else {
      createMut.mutate(body,{onSettled:()=>setSavingId(null)});
    }
  }

  if (!auth) return null;
  const allowedBranches = auth.role==="super" ? branches : branches.filter((b) => b.id===auth.branchId);

  return (
    <AdminLayout title="Kelola Pembayaran Siswa">
      <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
        <div>
          <h1 className="text-lg font-bold leading-tight">Kelola Pembayaran Siswa</h1>
          <p className="text-xs text-muted-foreground mt-0.5">Kelola tagihan, voucher, cicilan, dan cetak kwitansi siswa</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Button variant="outline" size="sm" className="h-9 gap-1.5 text-xs" onClick={refetchAll}>
            <RefreshCw className="w-3.5 h-3.5"/> Refresh Data
          </Button>
          <Popover open={downloadOpen} onOpenChange={setDownloadOpen}>
            <PopoverTrigger asChild>
              <Button size="sm" className="h-9 gap-1.5 text-xs" style={{background:"linear-gradient(135deg,#c8102e,#a00d24)"}}>
                <Download className="w-3.5 h-3.5"/> Download Data <ChevronDown className="w-3 h-3"/>
              </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="p-0 w-auto">
              <DownloadPanel regsWithPay={displayed} branches={allowedBranches} onClose={() => setDownloadOpen(false)}/>
            </PopoverContent>
          </Popover>
          {auth.role!=="marketing" && (
            <Button variant="outline" size="sm" className="h-9 gap-1.5 text-xs">
              <Building2 className="w-3.5 h-3.5"/> Laporan Cabang
            </Button>
          )}
        </div>
      </div>

      {/* Search + Filters */}
      <div className="flex flex-wrap gap-2 mb-3">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground"/>
          <Input placeholder="Cari nama, HP, kwitansi, sekolah..." className="pl-8 h-9 text-xs"
            value={search} onChange={(e) => setSearch(e.target.value)}/>
        </div>
        {auth.role==="super" && (
          <Select value={filterBranch} onValueChange={setFilterBranch}>
            <SelectTrigger className="h-9 w-36 text-xs"><SelectValue placeholder="Semua Cabang"/></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Cabang</SelectItem>
              {branches.map((b) => <SelectItem key={b.id} value={String(b.id)}>{b.name}</SelectItem>)}
            </SelectContent>
          </Select>
        )}
        <Select value={filterProgram} onValueChange={setFilterProgram}>
          <SelectTrigger className="h-9 w-32 text-xs"><SelectValue placeholder="Program"/></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua Program</SelectItem>
            <SelectItem value="Reguler">Reguler</SelectItem>
            <SelectItem value="Intensif">Intensif</SelectItem>
          </SelectContent>
        </Select>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="h-9 w-32 text-xs"><SelectValue placeholder="Status"/></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua Status</SelectItem>
            <SelectItem value="Cicilan">Cicilan</SelectItem>
            <SelectItem value="Lunas">Lunas</SelectItem>
            <SelectItem value="Menunggak">Menunggak</SelectItem>
          </SelectContent>
        </Select>
        <Input type="date" className="h-9 w-36 text-xs" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)}/>
        <Input type="date" className="h-9 w-36 text-xs" value={dateTo} onChange={(e) => setDateTo(e.target.value)}/>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-5">
        {TAB_LABELS.map((t) => {
          const isActive = tab===t;
          return (
            <button key={t} onClick={() => setTab(t)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                isActive?"text-white border-transparent":"border-border text-muted-foreground hover:text-foreground hover:border-foreground/30"
              }`}
              style={isActive?{background:"linear-gradient(135deg,#c8102e,#a00d24)"}:{}}>
              {t}
              <span className={`inline-flex items-center justify-center w-5 h-5 rounded-full text-[10px] font-bold ${
                isActive?"bg-white/20 text-white":"bg-muted text-muted-foreground"
              }`}>{tabCounts[t]}</span>
            </button>
          );
        })}
      </div>

      {/* Cards */}
      {displayed.length===0 ? (
        <Card><CardContent className="p-10 text-center text-muted-foreground"><p className="text-sm">Tidak ada data.</p></CardContent></Card>
      ) : (
        <div className="space-y-2">
          {displayed.map(({reg,payment},i) => (
            <PaymentCard
              key={reg.id} index={i+1} reg={reg} payment={payment}
              isOpen={expanded===reg.id}
              onToggle={() => setExpanded(expanded===reg.id ? null : reg.id)}
              auth={auth}
              onSaveConfig={(form) => handleSaveConfig(reg, payment, form)}
              onDelete={() => { if (payment && confirm("Hapus data pembayaran ini?")) deleteMut.mutate(payment.id); }}
              saving={savingId===reg.id}
            />
          ))}
        </div>
      )}

      {displayed.length>0 && (
        <p className="text-xs text-muted-foreground mt-4">Total {displayed.length} siswa</p>
      )}
    </AdminLayout>
  );
}

import { useQueryClient } from "@tanstack/react-query";
import { AdminLayout, useRequireAuth } from "@/components/admin-layout";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  useListRegistrations,
  useUpdateRegistration,
  useDeleteRegistration,
  getListRegistrationsQueryKey,
  getGetAdminStatsQueryKey,
} from "@workspace/api-client-react";
import { Check, MessageSquare, Search, Trash2, X } from "lucide-react";
import { useState } from "react";

const STATUSES = ["Semua", "Baru", "Disetujui", "Ditolak"] as const;

export default function AdminPendaftaran() {
  const auth = useRequireAuth();
  const qc = useQueryClient();
  const [filter, setFilter] = useState<(typeof STATUSES)[number]>("Semua");
  const [searchCode, setSearchCode] = useState("");

  const isMarketing = auth?.role === "marketing";
  const isBranch = auth?.role === "branch";

  // Build query params based on role
  const params: { branchId?: number; status?: string; discCode?: string } = {};
  if (isBranch && auth.branchId) {
    params.branchId = auth.branchId;
  }
  if (isMarketing && auth.discCode) {
    params.discCode = auth.discCode;
  }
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

  // For super admin: allow searching by any disc code
  const displayedRegs = auth?.role === "super" && searchCode.trim()
    ? regs.filter((r) => r.discCode?.toLowerCase().includes(searchCode.trim().toLowerCase()))
    : regs;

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

        {/* Super admin: search by voucher code */}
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

        {/* Marketing: show their own code info */}
        {isMarketing && auth.discCode && (
          <div className="text-sm text-muted-foreground">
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

                {/* Marketing role: read-only, no approve/reject/delete */}
                {!isMarketing && (
                  <div className="flex flex-wrap gap-2">
                    {r.status === "Baru" && (
                      <>
                        <Button size="sm" onClick={() => setStatus(r.id, "Disetujui")} disabled={updateMutation.isPending}>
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

                {/* Marketing: only WhatsApp contact */}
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
    </AdminLayout>
  );
}

import { useQueryClient } from "@tanstack/react-query";
import { AdminLayout, useRequireAuth } from "@/components/admin-layout";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  useListRegistrations,
  useUpdateRegistration,
  useDeleteRegistration,
  getListRegistrationsQueryKey,
  getGetAdminStatsQueryKey,
} from "@workspace/api-client-react";
import { Check, MessageSquare, Trash2, X } from "lucide-react";
import { useState } from "react";

const STATUSES = ["Semua", "Baru", "Disetujui", "Ditolak"] as const;

export default function AdminPendaftaran() {
  const auth = useRequireAuth();
  const qc = useQueryClient();
  const [filter, setFilter] = useState<(typeof STATUSES)[number]>("Semua");

  const params: { branchId?: number; status?: string } = {};
  if (auth?.role === "branch" && auth.branchId) params.branchId = auth.branchId;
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

  return (
    <AdminLayout title="Pendaftaran">
      <div className="flex flex-wrap gap-2 mb-5">
        {STATUSES.map((s) => (
          <Button key={s} variant={filter === s ? "default" : "outline"} size="sm" onClick={() => setFilter(s)}>
            {s}
          </Button>
        ))}
      </div>

      {isLoading ? (
        <p className="text-muted-foreground">Memuat...</p>
      ) : regs.length === 0 ? (
        <Card><CardContent className="p-8 text-center text-muted-foreground">Belum ada pendaftaran.</CardContent></Card>
      ) : (
        <div className="space-y-3">
          {regs.map((r) => (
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
                  {r.discCode && <div><span className="text-muted-foreground">Diskon: </span>{r.discCode} ({r.discPct}%)</div>}
                  <div><span className="text-muted-foreground">Tanggal: </span>{new Date(r.createdAt).toLocaleString("id-ID")}</div>
                </div>
                {r.message && (
                  <div className="text-sm bg-muted/50 rounded-md p-3 mb-3">
                    <span className="text-muted-foreground">Pesan: </span>{r.message}
                  </div>
                )}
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
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </AdminLayout>
  );
}

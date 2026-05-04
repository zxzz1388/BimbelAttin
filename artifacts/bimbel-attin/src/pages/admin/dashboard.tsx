import { AdminLayout, useRequireAuth } from "@/components/admin-layout";
import { Card, CardContent } from "@/components/ui/card";
import { useGetAdminStats } from "@workspace/api-client-react";
import { CheckCircle2, ClipboardList, FileText, XCircle } from "lucide-react";
import { useEffect } from "react";
import { useLocation } from "wouter";

export default function AdminDashboard() {
  const auth = useRequireAuth();
  const [, setLocation] = useLocation();

  // Marketing accounts have no dashboard — redirect directly to pendaftaran
  useEffect(() => {
    if (auth?.role === "marketing") {
      setLocation("/admin/pendaftaran");
    }
  }, [auth, setLocation]);

  const params = auth?.role === "branch" && auth.branchId ? { branchId: auth.branchId } : undefined;
  const { data } = useGetAdminStats(params);

  const cards = [
    { label: "Pendaftaran Baru", value: data?.newRegistrations ?? 0, icon: ClipboardList, color: "text-primary bg-primary/10" },
    { label: "Disetujui", value: data?.approvedRegistrations ?? 0, icon: CheckCircle2, color: "text-emerald-600 bg-emerald-500/10" },
    { label: "Ditolak", value: data?.rejectedRegistrations ?? 0, icon: XCircle, color: "text-destructive bg-destructive/10" },
    { label: "Total Pendaftaran", value: data?.totalRegistrations ?? 0, icon: FileText, color: "text-secondary bg-secondary/10" },
  ];

  return (
    <AdminLayout title="Dashboard">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => (
          <Card key={c.label}>
            <CardContent className="p-5">
              <div className={`w-10 h-10 rounded-md flex items-center justify-center mb-3 ${c.color}`}>
                <c.icon className="w-5 h-5" />
              </div>
              <div className="text-3xl font-bold">{c.value}</div>
              <div className="text-xs text-muted-foreground uppercase tracking-wider mt-1">{c.label}</div>
            </CardContent>
          </Card>
        ))}
      </div>
      <Card className="mt-6">
        <CardContent className="p-6">
          <h2 className="font-bold mb-1">Selamat datang, {auth?.username}.</h2>
          <p className="text-sm text-muted-foreground">
            {auth?.role === "super"
              ? "Anda memiliki akses penuh ke seluruh modul admin Bimbel Attin Indonesia."
              : auth?.role === "marketing"
              ? "Mengarahkan ke halaman pendaftaran..."
              : `Anda dapat mengelola pendaftaran cabang ${auth?.branchName}.`}
          </p>
        </CardContent>
      </Card>
    </AdminLayout>
  );
}

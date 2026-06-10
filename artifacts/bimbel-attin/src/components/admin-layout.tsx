import { Link, useLocation } from "wouter";
import { useEffect, useState } from "react";
import {
  AppWindow,
  ClipboardList,
  GraduationCap,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  PlayCircle,
  Settings,
  Tag,
  Trophy,
  Users,
  Wallet,
  BookOpen,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { clearAuth, getAuth } from "@/lib/auth";
import type { LoginResult } from "@workspace/api-client-react";

const ITEMS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true, roles: ["super", "branch"] },
  { href: "/admin/pendaftaran", label: "Pendaftaran", icon: ClipboardList, roles: ["super", "branch", "marketing"] },
  { href: "/admin/pembayaran", label: "Pembayaran", icon: Wallet, roles: ["super", "branch"] },
  { href: "/admin/cabang", label: "Cabang", icon: MapPin, roles: ["super"] },
  { href: "/admin/marketing", label: "Marketing", icon: Users, roles: ["super"] },
  { href: "/admin/program", label: "Program", icon: BookOpen, roles: ["super"] },
  { href: "/admin/video", label: "Video", icon: PlayCircle, roles: ["super"] },
  { href: "/admin/galeri", label: "Galeri", icon: ImageIcon, roles: ["super"] },
  { href: "/admin/lulusan", label: "Lulusan", icon: Trophy, roles: ["super"] },
  { href: "/admin/diskon", label: "Diskon", icon: Tag, roles: ["super"] },
  { href: "/admin/tryout", label: "Try Out", icon: GraduationCap, roles: ["super"] },
  { href: "/admin/apps", label: "Aplikasi", icon: AppWindow, roles: ["super"] },
  { href: "/admin/pengaturan", label: "Pengaturan", icon: Settings, roles: ["super"] },
];

export function useRequireAuth(): LoginResult | null {
  const [auth, setAuthState] = useState<LoginResult | null>(null);
  const [, setLocation] = useLocation();
  useEffect(() => {
    const a = getAuth();
    if (!a) {
      setLocation("/admin/login");
    } else {
      setAuthState(a);
    }
  }, [setLocation]);
  return auth;
}

function roleLabel(auth: LoginResult): string {
  if (auth.role === "super") return "Super Admin";
  if (auth.role === "marketing") return `Marketing${auth.marketingName ? ` — ${auth.marketingName}` : ""}`;
  return auth.branchName ?? "Cabang";
}

function roleBadgeVariant(role: string): "default" | "secondary" | "outline" {
  if (role === "super") return "default";
  if (role === "marketing") return "outline";
  return "secondary";
}

export function AdminLayout({ children, title }: { children: React.ReactNode; title?: string }) {
  const auth = useRequireAuth();
  const [location, setLocation] = useLocation();
  const [open, setOpen] = useState(false);

  if (!auth) {
    return <div className="min-h-screen flex items-center justify-center text-muted-foreground">Memuat...</div>;
  }

  const items = ITEMS.filter((i) => i.roles.includes(auth.role));

  const handleLogout = () => {
    clearAuth();
    setLocation("/admin/login");
  };

  const Sidebar = (
    <aside className="w-64 bg-card border-r flex flex-col h-full">
      <div className="p-5 border-b">
        <Link href="/" className="flex items-center gap-2.5 font-bold">
          <img src="/logo-attin.jpg" alt="Logo" className="w-9 h-9 rounded-lg object-cover" />
          <span>
            <span className="block text-primary leading-tight text-sm">Bimbel Attin</span>
            <span className="block text-[10px] uppercase tracking-wider text-muted-foreground">Admin Panel</span>
          </span>
        </Link>
      </div>
      <div className="px-5 py-4 border-b">
        <p className="text-xs uppercase tracking-wider text-muted-foreground mb-1">Login sebagai</p>
        <p className="font-semibold text-sm">{auth.username}</p>
        <Badge variant={roleBadgeVariant(auth.role)} className="mt-2 text-[10px]">
          {roleLabel(auth)}
        </Badge>
        {auth.role === "marketing" && auth.discCode && (
          <p className="text-[11px] text-muted-foreground mt-1">Kode: <span className="font-mono font-semibold text-foreground">{auth.discCode}</span></p>
        )}
      </div>
      <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
        {items.map((it) => {
          const active = it.exact ? location === it.href : location === it.href || location.startsWith(it.href + "/");
          return (
            <Link
              key={it.href}
              href={it.href}
              onClick={() => setOpen(false)}
              className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                active ? "bg-primary text-primary-foreground" : "hover:bg-muted text-foreground/80"
              }`}
            >
              <it.icon className="w-4 h-4" /> {it.label}
            </Link>
          );
        })}
      </nav>
      <div className="p-3 border-t">
        <Button variant="ghost" className="w-full justify-start gap-2" onClick={handleLogout}>
          <LogOut className="w-4 h-4" /> Logout
        </Button>
      </div>
    </aside>
  );

  return (
    <div className="min-h-screen bg-background flex">
      <div className="hidden md:flex h-screen sticky top-0">{Sidebar}</div>
      {open && (
        <div className="md:hidden fixed inset-0 z-40 flex">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <div className="relative h-full">{Sidebar}</div>
        </div>
      )}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="md:hidden border-b bg-card px-4 h-14 flex items-center justify-between sticky top-0 z-20">
          <button onClick={() => setOpen(true)} className="p-2"><Menu className="w-5 h-5" /></button>
          <span className="font-semibold">{title ?? "Admin"}</span>
          <span className="w-9" />
        </header>
        <main className="flex-1 p-4 md:p-8">
          {title && <h1 className="text-2xl md:text-3xl font-bold mb-6 hidden md:block">{title}</h1>}
          {children}
        </main>
      </div>
    </div>
  );
}

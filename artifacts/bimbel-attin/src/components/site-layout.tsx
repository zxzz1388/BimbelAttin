import { Link, useLocation } from "wouter";
import { GraduationCap, Menu, Moon, Sun, Tag, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useListDiscounts } from "@workspace/api-client-react";

const NAV = [
  { href: "/", label: "Beranda" },
  { href: "/program", label: "Program" },
  { href: "/cabang", label: "Cabang" },
  { href: "/video", label: "Video" },
  { href: "/galeri", label: "Galeri" },
  { href: "/lulusan", label: "Lulusan" },
  { href: "/aplikasi", label: "Try Out" },
];

function ThemeToggle() {
  const [dark, setDark] = useState(true);
  useEffect(() => {
    const saved = localStorage.getItem("theme");
    const isDark = saved ? saved === "dark" : true;
    setDark(isDark);
    document.documentElement.classList.toggle("dark", isDark);
  }, []);
  const toggle = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("theme", next ? "dark" : "light");
  };
  return (
    <Button variant="ghost" size="icon" onClick={toggle} aria-label="Toggle tema">
      {dark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
    </Button>
  );
}

function FloatingDiskon() {
  const { data: discounts = [] } = useListDiscounts();
  const active = discounts.filter((d) => d.active);
  const [open, setOpen] = useState(false);

  if (active.length === 0) return null;

  return (
    <div className="fixed bottom-6 right-5 z-50 flex flex-col items-end gap-2">
      {open && (
        <div className="bg-card border border-border rounded-2xl shadow-2xl p-4 w-64 space-y-2 animate-in fade-in slide-in-from-bottom-2 duration-200">
          <div className="flex items-center justify-between mb-3">
            <p className="font-bold text-sm flex items-center gap-2">
              <Tag className="w-4 h-4 text-secondary" /> Promo Aktif
            </p>
            <button onClick={() => setOpen(false)} className="text-muted-foreground hover:text-foreground">
              <X className="w-4 h-4" />
            </button>
          </div>
          {active.map((d) => (
            <div key={d.id} className="bg-muted/60 rounded-lg p-3 flex items-center justify-between gap-2">
              <div>
                <code className="text-xs font-bold tracking-widest text-primary">{d.code}</code>
                {d.description && <p className="text-[11px] text-muted-foreground mt-0.5 leading-tight">{d.description}</p>}
              </div>
              <span className="text-sm font-extrabold text-secondary shrink-0">
                Rp {d.pct.toLocaleString("id-ID")}
              </span>
            </div>
          ))}
          <Link
            href="/daftar"
            onClick={() => setOpen(false)}
            className="block w-full bg-primary text-primary-foreground text-center text-xs font-semibold py-2 rounded-lg mt-1 hover:bg-primary/90 transition-colors"
          >
            Daftar & Pakai Voucer
          </Link>
        </div>
      )}
      <button
        onClick={() => setOpen(!open)}
        className="relative bg-secondary text-secondary-foreground w-14 h-14 rounded-full shadow-xl flex items-center justify-center hover:scale-105 active:scale-95 transition-transform"
        aria-label="Promo diskon"
      >
        <Tag className="w-6 h-6" />
        <span className="absolute -top-1 -right-1 bg-primary text-primary-foreground text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center">
          {active.length}
        </span>
      </button>
    </div>
  );
}

export function SiteHeader() {
  const [location] = useLocation();
  const [open, setOpen] = useState(false);
  return (
    <header className="border-b sticky top-0 bg-background/85 backdrop-blur-md z-30">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-bold text-lg">
          <span className="w-9 h-9 rounded-md bg-primary text-primary-foreground flex items-center justify-center">
            <GraduationCap className="w-5 h-5" />
          </span>
          <span className="leading-tight">
            <span className="block text-primary">Bimbel Attin</span>
            <span className="block text-[10px] font-medium text-muted-foreground tracking-wider uppercase">Indonesia</span>
          </span>
        </Link>
        <nav className="hidden lg:flex items-center gap-1 text-sm font-medium">
          {NAV.map((n) => {
            const active = location === n.href || (n.href !== "/" && location.startsWith(n.href));
            return (
              <Link
                key={n.href}
                href={n.href}
                className={`px-3 py-2 rounded-md transition-colors ${
                  active
                    ? "text-primary bg-primary/10"
                    : "text-foreground/80 hover:text-primary hover:bg-muted"
                }`}
              >
                {n.label}
              </Link>
            );
          })}
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link
            href="/daftar"
            className="hidden md:inline-flex bg-primary text-primary-foreground px-4 py-2 rounded-md font-medium text-sm hover:bg-primary/90 transition-colors"
          >
            Daftar Sekarang
          </Link>
          <button
            className="lg:hidden p-2 rounded-md hover:bg-muted"
            onClick={() => setOpen(!open)}
            aria-label="Menu"
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>
      {open && (
        <div className="lg:hidden border-t bg-background">
          <nav className="container mx-auto px-4 py-3 flex flex-col gap-1">
            {NAV.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                onClick={() => setOpen(false)}
                className="px-3 py-2 rounded-md hover:bg-muted text-sm font-medium"
              >
                {n.label}
              </Link>
            ))}
            <Link
              href="/daftar"
              onClick={() => setOpen(false)}
              className="bg-primary text-primary-foreground px-3 py-2 rounded-md text-sm font-medium text-center mt-2"
            >
              Daftar Sekarang
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t mt-20 bg-muted/30">
      <div className="container mx-auto px-4 py-12 grid md:grid-cols-3 gap-8">
        <div>
          <div className="flex items-center gap-2 font-bold text-lg mb-3">
            <span className="w-9 h-9 rounded-md bg-primary text-primary-foreground flex items-center justify-center">
              <GraduationCap className="w-5 h-5" />
            </span>
            <span className="text-primary">Bimbel Attin Indonesia</span>
          </div>
          <p className="text-sm text-muted-foreground">
            Bimbingan belajar terpercaya di Sumatera Barat dan Bengkulu untuk
            persiapan UTBK/SNBT dan ujian masuk PTN.
          </p>
        </div>
        <div>
          <h4 className="font-semibold mb-3 text-sm uppercase tracking-wider">Navigasi</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            {NAV.slice(0, 5).map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="hover:text-primary">{n.label}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="font-semibold mb-3 text-sm uppercase tracking-wider">Lainnya</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link href="/aplikasi" className="hover:text-primary">Try Out Online</Link></li>
            <li><Link href="/daftar" className="hover:text-primary">Pendaftaran</Link></li>
            <li><Link href="/admin/login" className="hover:text-primary">Login Admin</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t py-6 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} Bimbel Attin Indonesia. Hak cipta dilindungi.
      </div>
    </footer>
  );
}

export function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
      <FloatingDiskon />
    </div>
  );
}

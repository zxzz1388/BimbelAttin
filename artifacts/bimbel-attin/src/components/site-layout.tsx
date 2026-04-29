import { Link, useLocation } from "wouter";
import { GraduationCap, Menu, Moon, Sun, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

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
    </div>
  );
}

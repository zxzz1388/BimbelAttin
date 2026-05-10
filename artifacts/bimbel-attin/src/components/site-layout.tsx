import { Link, useLocation } from "wouter";
import { GraduationCap, Menu, Moon, Sun, X, ClipboardList, UserPlus, BookOpen, Phone } from "lucide-react";
import { useEffect, useState } from "react";
import { motion, AnimatePresence, useAnimation } from "framer-motion";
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

const STUDENT_FEATURES = [
  { icon: UserPlus, label: "Daftar Sekarang", sub: "Pendaftaran online mudah", href: "/daftar", color: "text-[#c8102e]" },
  { icon: ClipboardList, label: "Try Out Online", sub: "Latihan soal gratis", href: "/tryout", color: "text-[#d4a017]" },
  { icon: BookOpen, label: "Lihat Program", sub: "Intensif, reguler & privat", href: "/program", color: "text-blue-400" },
  { icon: Phone, label: "Hubungi Cabang", sub: "11 cabang Sumbar & Bengkulu", href: "/cabang", color: "text-green-400" },
];

function FloatingDiskon() {
  const { data: discounts = [] } = useListDiscounts();
  const active = discounts.filter((d) => d.active);
  const [open, setOpen] = useState(false);
  const controls = useAnimation();

  // Auto-open once after 3 seconds, then close after 5 more
  useEffect(() => {
    const t1 = setTimeout(() => setOpen(true), 3000);
    const t2 = setTimeout(() => setOpen(false), 8000);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  // Floating bob animation
  useEffect(() => {
    controls.start({
      y: [0, -10, 0],
      transition: { duration: 2.2, repeat: Infinity, ease: "easeInOut" },
    });
  }, [controls]);

  if (active.length === 0) return null;

  return (
    <div className="fixed bottom-6 right-4 z-50 flex flex-col items-end gap-3">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.85, y: 20, transformOrigin: "bottom right" }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 16 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            className="w-72 rounded-2xl shadow-2xl overflow-hidden border border-white/10"
            style={{ background: "linear-gradient(145deg, hsl(var(--card)) 0%, hsl(var(--card)/0.95) 100%)" }}
          >
            {/* Header */}
            <div className="relative px-5 pt-5 pb-4" style={{ background: "linear-gradient(135deg, #c8102e 0%, #a00d24 100%)" }}>
              {/* Decorative circles */}
              <div className="absolute -top-6 -right-6 w-20 h-20 rounded-full bg-white/10" />
              <div className="absolute -bottom-4 -left-4 w-14 h-14 rounded-full bg-white/10" />

              <div className="flex items-start justify-between relative z-10">
                <div>
                  <p className="text-[10px] font-semibold text-white/70 tracking-[0.2em] uppercase mb-0.5">Khusus Siswa</p>
                  <h3 className="text-2xl font-extrabold text-white leading-none tracking-tight">
                    PROMO
                  </h3>
                  <p className="text-lg font-extrabold text-[#ffd700] leading-none">
                    DISKON
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-white/70">hingga</p>
                  <p className="text-2xl font-extrabold text-[#ffd700]">
                    Rp {Math.max(...active.map((d) => d.pct)).toLocaleString("id-ID")}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setOpen(false)}
                className="absolute top-3 right-3 w-6 h-6 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center z-10 transition-colors"
              >
                <X className="w-3.5 h-3.5 text-white" />
              </button>
            </div>

            {/* Discount codes */}
            <div className="px-4 py-3 space-y-2 border-b border-border/50">
              {active.map((d, i) => (
                <motion.div
                  key={d.id}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.08 + i * 0.06 }}
                  className="flex items-center justify-between bg-muted/60 rounded-lg px-3 py-2"
                >
                  <div>
                    <code className="text-xs font-bold tracking-widest text-[#c8102e]">{d.code}</code>
                    {d.description && (
                      <p className="text-[10px] text-muted-foreground leading-tight mt-0.5">{d.description}</p>
                    )}
                  </div>
                  <span className="text-sm font-extrabold text-[#d4a017] shrink-0 ml-2">
                    Rp {d.pct.toLocaleString("id-ID")}
                  </span>
                </motion.div>
              ))}
            </div>

            {/* Student features */}
            <div className="px-4 py-3 space-y-1.5">
              <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">Fitur Siswa</p>
              {STUDENT_FEATURES.map((f, i) => (
                <motion.div
                  key={f.href}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.18 + i * 0.05 }}
                >
                  <Link
                    href={f.href}
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/60 transition-colors group"
                  >
                    <div className={`w-8 h-8 rounded-md bg-muted flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform ${f.color}`}>
                      <f.icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold leading-none">{f.label}</p>
                      <p className="text-[10px] text-muted-foreground mt-0.5">{f.sub}</p>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>

            {/* CTA */}
            <div className="px-4 pb-4">
              <Link
                href="/daftar"
                onClick={() => setOpen(false)}
                className="block w-full text-center text-xs font-bold py-2.5 rounded-xl text-white transition-all active:scale-95"
                style={{ background: "linear-gradient(135deg, #c8102e 0%, #a00d24 100%)" }}
              >
                Daftar & Gunakan Kode Diskon
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating trigger button */}
      <motion.button
        animate={controls}
        onClick={() => setOpen(!open)}
        aria-label="Promo diskon siswa"
        className="relative w-16 h-16 rounded-full shadow-2xl flex flex-col items-center justify-center focus:outline-none"
        style={{ background: "linear-gradient(135deg, #c8102e 0%, #a00d24 100%)" }}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.93 }}
      >
        {/* Pulsing ring */}
        <motion.span
          className="absolute inset-0 rounded-full"
          style={{ border: "2px solid #c8102e" }}
          animate={{ scale: [1, 1.5, 1.5], opacity: [0.8, 0, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeOut" }}
        />
        <motion.span
          className="absolute inset-0 rounded-full"
          style={{ border: "2px solid #c8102e" }}
          animate={{ scale: [1, 1.5, 1.5], opacity: [0.5, 0, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeOut", delay: 0.5 }}
        />

        {/* Label */}
        <span className="text-[9px] font-extrabold text-white tracking-wider leading-none">
          DISKON
        </span>
        <span className="text-[7px] font-bold text-[#ffd700] tracking-wide leading-none mt-0.5">
          PROMO
        </span>

        {/* Badge count */}
        {active.length > 0 && (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute -top-1 -right-1 bg-[#d4a017] text-white text-[9px] font-extrabold w-5 h-5 rounded-full flex items-center justify-center shadow-md"
          >
            {active.length}
          </motion.span>
        )}
      </motion.button>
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

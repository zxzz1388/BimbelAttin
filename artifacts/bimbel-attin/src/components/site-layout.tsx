import { Link, useLocation } from "wouter";
import { Menu, Moon, Sun, X, ClipboardList, UserPlus, BookOpen, Phone } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useAnimation, useDragControls } from "framer-motion";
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

/* SVG: student face with graduation cap (toga) */
function StudentToga({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="50" cy="92" rx="32" ry="14" fill="#c8102e" />
      <path d="M22 80 Q50 95 78 80 L82 100 H18 Z" fill="#a00d24" />
      <path d="M38 70 Q50 78 62 70 L65 82 Q50 90 35 82 Z" fill="#e8e8e8" />
      <path d="M47 70 L50 76 L53 70" fill="#c8102e" />
      <rect x="44" y="62" width="12" height="12" rx="4" fill="#f5cba7" />
      <ellipse cx="50" cy="52" rx="20" ry="22" fill="#f5cba7" />
      <ellipse cx="50" cy="34" rx="20" ry="10" fill="#3b2314" />
      <ellipse cx="43" cy="50" rx="3" ry="3.5" fill="#fff" />
      <ellipse cx="57" cy="50" rx="3" ry="3.5" fill="#fff" />
      <ellipse cx="43.5" cy="50.5" rx="1.8" ry="2" fill="#2c1a0e" />
      <ellipse cx="57.5" cy="50.5" rx="1.8" ry="2" fill="#2c1a0e" />
      <circle cx="44.5" cy="49.5" r="0.7" fill="#fff" />
      <circle cx="58.5" cy="49.5" r="0.7" fill="#fff" />
      <path d="M40 46 Q43 44.5 46 46" stroke="#3b2314" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M54 46 Q57 44.5 60 46" stroke="#3b2314" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M44 57 Q50 63 56 57" stroke="#c8102e" strokeWidth="1.8" strokeLinecap="round" fill="none" />
      <ellipse cx="38" cy="57" rx="4" ry="2.5" fill="#f4a5a5" opacity="0.5" />
      <ellipse cx="62" cy="57" rx="4" ry="2.5" fill="#f4a5a5" opacity="0.5" />
      <rect x="32" y="27" width="36" height="5" rx="2" fill="#1a1a1a" />
      <polygon points="50,14 72,27 50,27 28,27" fill="#1a1a1a" />
      <circle cx="50" cy="14" r="2.5" fill="#d4a017" />
      <line x1="50" y1="14" x2="65" y2="24" stroke="#d4a017" strokeWidth="1.5" />
      <line x1="65" y1="24" x2="65" y2="34" stroke="#d4a017" strokeWidth="1.5" />
      <line x1="62" y1="34" x2="62" y2="40" stroke="#d4a017" strokeWidth="1.2" />
      <line x1="65" y1="34" x2="65" y2="41" stroke="#d4a017" strokeWidth="1.2" />
      <line x1="68" y1="34" x2="68" y2="40" stroke="#d4a017" strokeWidth="1.2" />
    </svg>
  );
}

const STUDENT_FEATURES = [
  { icon: UserPlus, label: "Daftar Sekarang", sub: "Pendaftaran online mudah", href: "/daftar", color: "text-[#c8102e]" },
  { icon: ClipboardList, label: "Try Out Online", sub: "Latihan soal gratis", href: "/tryout", color: "text-[#d4a017]" },
  { icon: BookOpen, label: "Lihat Program", sub: "Intensif, reguler & privat", href: "/program", color: "text-blue-400" },
  { icon: Phone, label: "Hubungi Cabang", sub: "11 cabang Sumbar & Bengkulu", href: "/cabang", color: "text-green-400" },
];

const FLOATING_KEY = "bimbel-attin-floating-enabled";

function FloatingDiskon() {
  const { data: discounts = [] } = useListDiscounts();
  const active = discounts.filter((d) => d.active);
  const [open, setOpen] = useState(false);
  const controls = useAnimation();
  const constraintsRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);
  const [floatingEnabled, setFloatingEnabled] = useState(() => {
    const saved = localStorage.getItem(FLOATING_KEY);
    return saved === null ? true : saved === "true";
  });

  useEffect(() => {
    const handler = (e: Event) => {
      setFloatingEnabled((e as CustomEvent<boolean>).detail);
    };
    window.addEventListener("bimbel-floating-change", handler);
    return () => window.removeEventListener("bimbel-floating-change", handler);
  }, []);

  /* Continuous floating bob */
  useEffect(() => {
    controls.start({
      y: [0, -12, 0],
      transition: { duration: 2.4, repeat: Infinity, ease: "easeInOut" },
    });
  }, [controls]);

  if (!floatingEnabled || active.length === 0) return null;

  const handleClick = () => {
    if (!isDragging.current) setOpen((v) => !v);
  };

  return (
    <>
      {/* Full-viewport drag area */}
      <div ref={constraintsRef} className="fixed inset-0 pointer-events-none z-50" />

      <motion.div
        drag
        dragConstraints={constraintsRef}
        dragElastic={0.1}
        dragMomentum={false}
        onDragStart={() => { isDragging.current = true; }}
        onDragEnd={() => { setTimeout(() => { isDragging.current = false; }, 50); }}
        className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-3 touch-none"
        style={{ cursor: "grab" }}
        whileDrag={{ cursor: "grabbing", scale: 1.04 }}
      >
        {/* ── Expanded panel ── */}
        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0, scale: 0.82, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.82, y: 16 }}
              transition={{ type: "spring", stiffness: 300, damping: 26 }}
              className="w-72 rounded-2xl shadow-2xl overflow-hidden border border-white/10 bg-card"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Red header */}
              <div
                className="relative px-5 pt-5 pb-4 overflow-hidden"
                style={{ background: "linear-gradient(135deg,#c8102e 0%,#a00d24 100%)" }}
              >
                <div className="absolute -top-6 -right-6 w-24 h-24 rounded-full bg-white/10 pointer-events-none" />
                <div className="absolute -bottom-4 left-4 w-14 h-14 rounded-full bg-white/10 pointer-events-none" />
                <div className="relative flex items-start justify-between z-10">
                  <div>
                    <p className="text-[10px] font-semibold text-white/70 tracking-[0.2em] uppercase mb-0.5">Khusus Siswa</p>
                    <h3 className="text-2xl font-extrabold text-white leading-none">PROMO</h3>
                    <p className="text-xl font-extrabold leading-none" style={{ color: "#ffd700" }}>DISKON</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-white/70">hingga</p>
                    <p className="text-xl font-extrabold" style={{ color: "#ffd700" }}>
                      Rp {Math.max(...active.map((d) => d.pct)).toLocaleString("id-ID")}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setOpen(false)}
                  className="absolute top-3 right-3 w-6 h-6 rounded-full bg-white/20 hover:bg-white/35 flex items-center justify-center z-10 transition-colors"
                >
                  <X className="w-3.5 h-3.5 text-white" />
                </button>
              </div>

              {/* Discount codes */}
              <div className="px-4 py-3 space-y-2 border-b border-border/50">
                {active.map((d, i) => (
                  <motion.div
                    key={d.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.06 + i * 0.06 }}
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
              <div className="px-4 py-3 space-y-1">
                <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">Fitur Siswa</p>
                {STUDENT_FEATURES.map((f, i) => (
                  <motion.div key={f.href} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 + i * 0.05 }}>
                    <Link href={f.href} onClick={() => setOpen(false)}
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
                <Link href="/daftar" onClick={() => setOpen(false)}
                  className="block w-full text-center text-xs font-bold py-2.5 rounded-xl text-white active:scale-95 transition-transform"
                  style={{ background: "linear-gradient(135deg,#c8102e 0%,#a00d24 100%)" }}
                >
                  Daftar & Gunakan Kode Diskon
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Floating trigger: student in toga ── */}
        <motion.button
          animate={controls}
          onClick={handleClick}
          aria-label="Promo diskon siswa"
          className="relative flex flex-col items-center focus:outline-none select-none"
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.93 }}
        >
          {/* Pulsing rings */}
          <motion.span
            className="absolute rounded-full pointer-events-none"
            style={{ width: 72, height: 72, top: 0, border: "2.5px solid #c8102e" }}
            animate={{ scale: [1, 1.55, 1.55], opacity: [0.7, 0, 0] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: "easeOut" }}
          />
          <motion.span
            className="absolute rounded-full pointer-events-none"
            style={{ width: 72, height: 72, top: 0, border: "2.5px solid #d4a017" }}
            animate={{ scale: [1, 1.55, 1.55], opacity: [0.5, 0, 0] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: "easeOut", delay: 0.6 }}
          />

          {/* Avatar */}
          <div
            className="w-[72px] h-[72px] rounded-full overflow-hidden shadow-2xl flex items-end justify-center"
            style={{ background: "linear-gradient(160deg,#fff5f5 0%,#ffeaea 100%)", border: "3px solid #c8102e" }}
          >
            <StudentToga size={72} />
          </div>

          {/* PROMO badge */}
          <div className="mt-1 px-3 py-0.5 rounded-full shadow-lg" style={{ background: "linear-gradient(135deg,#c8102e 0%,#a00d24 100%)" }}>
            <span className="text-[10px] font-extrabold text-white tracking-widest uppercase">PROMO</span>
          </div>

          {/* Count badge */}
          {active.length > 0 && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 400, damping: 15 }}
              className="absolute -top-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-extrabold text-white shadow-md"
              style={{ background: "#d4a017" }}
            >
              {active.length}
            </motion.span>
          )}
        </motion.button>
      </motion.div>
    </>
  );
}

export function SiteHeader() {
  const [location] = useLocation();
  const [open, setOpen] = useState(false);
  return (
    <header className="border-b sticky top-0 bg-background/85 backdrop-blur-md z-30">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 font-bold text-lg">
          <img src="/logo-attin.jpg" alt="Logo Bimbel Attin" className="w-10 h-10 rounded-lg object-cover shadow-sm" />
          <span className="leading-tight">
            <span className="block text-primary text-base">Bimbel Attin</span>
            <span className="block text-[10px] font-medium text-muted-foreground tracking-wider uppercase">Indonesia</span>
          </span>
        </Link>
        <nav className="hidden lg:flex items-center gap-1 text-sm font-medium">
          {NAV.map((n) => {
            const active = location === n.href || (n.href !== "/" && location.startsWith(n.href));
            return (
              <Link key={n.href} href={n.href}
                className={`px-3 py-2 rounded-md transition-colors ${active ? "text-primary bg-primary/10" : "text-foreground/80 hover:text-primary hover:bg-muted"}`}
              >
                {n.label}
              </Link>
            );
          })}
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link href="/daftar" className="hidden md:inline-flex bg-primary text-primary-foreground px-4 py-2 rounded-md font-medium text-sm hover:bg-primary/90 transition-colors">
            Daftar Sekarang
          </Link>
          <button className="lg:hidden p-2 rounded-md hover:bg-muted" onClick={() => setOpen(!open)} aria-label="Menu">
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>
      {open && (
        <div className="lg:hidden border-t bg-background">
          <nav className="container mx-auto px-4 py-3 flex flex-col gap-1">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} onClick={() => setOpen(false)} className="px-3 py-2 rounded-md hover:bg-muted text-sm font-medium">{n.label}</Link>
            ))}
            <Link href="/daftar" onClick={() => setOpen(false)} className="bg-primary text-primary-foreground px-3 py-2 rounded-md text-sm font-medium text-center mt-2">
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
          <div className="flex items-center gap-2.5 font-bold text-lg mb-3">
            <img src="/logo-attin.jpg" alt="Logo" className="w-9 h-9 rounded-lg object-cover" />
            <span className="text-primary">Bimbel Attin Indonesia</span>
          </div>
          <p className="text-sm text-muted-foreground">
            Bimbingan belajar terpercaya untuk pembelajaran dan pemahaman materi sekolah serta persiapan UTBK/SNBT menuju PTN impian.
          </p>
        </div>
        <div>
          <h4 className="font-semibold mb-3 text-sm uppercase tracking-wider">Navigasi</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            {NAV.slice(0, 5).map((n) => (
              <li key={n.href}><Link href={n.href} className="hover:text-primary">{n.label}</Link></li>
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

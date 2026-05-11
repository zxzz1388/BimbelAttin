import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAdminLogin } from "@workspace/api-client-react";
import { useState } from "react";
import { useLocation } from "wouter";
import { setAuth } from "@/lib/auth";
import { motion } from "framer-motion";

export default function AdminLogin() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [, setLocation] = useLocation();
  const loginMutation = useAdminLogin();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    loginMutation.mutate(
      { data: { username, password } },
      {
        onSuccess: (data) => {
          setAuth(data);
          if (data.role === "marketing") {
            setLocation("/admin/pendaftaran");
          } else {
            setLocation("/admin");
          }
        },
      }
    );
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden"
      style={{ background: "linear-gradient(145deg,#1a0408 0%,#2d0910 40%,#0d0d0d 100%)" }}
    >
      {/* Decorative rings */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full opacity-20"
          style={{ background: "radial-gradient(circle,#c8102e 0%,transparent 70%)" }} />
        <div className="absolute -bottom-24 -right-24 w-80 h-80 rounded-full opacity-15"
          style={{ background: "radial-gradient(circle,#d4a017 0%,transparent 70%)" }} />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="w-full max-w-sm relative z-10"
      >
        {/* Logo + brand */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-24 h-24 rounded-2xl overflow-hidden shadow-2xl mb-4 border-2 border-white/10">
            <img src="/logo-attin.jpg" alt="Logo Bimbel Attin" className="w-full h-full object-cover" />
          </div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">Bimbel Attin</h1>
          <p className="text-xs text-white/50 uppercase tracking-[0.2em] mt-0.5">Indonesia</p>
        </div>

        {/* Card */}
        <div className="rounded-2xl border border-white/10 shadow-2xl overflow-hidden"
          style={{ background: "rgba(255,255,255,0.04)", backdropFilter: "blur(24px)" }}>
          <div className="px-6 pt-6 pb-2">
            <h2 className="text-xl font-bold text-white mb-0.5">Login</h2>
            <p className="text-sm text-white/50">Masuk ke panel pengelola</p>
          </div>

          <form onSubmit={handleLogin} className="px-6 pb-6 pt-4 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="username" className="text-white/70 text-sm">Username</Label>
              <Input
                id="username"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                placeholder="Masukkan username"
                className="bg-white/8 border-white/15 text-white placeholder:text-white/30 focus-visible:border-primary focus-visible:ring-primary/30"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password" className="text-white/70 text-sm">Password</Label>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="Masukkan password"
                className="bg-white/8 border-white/15 text-white placeholder:text-white/30 focus-visible:border-primary focus-visible:ring-primary/30"
              />
            </div>

            {loginMutation.isError && (
              <motion.p
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-sm text-red-400 text-center bg-red-500/10 rounded-lg py-2"
              >
                Username atau password salah.
              </motion.p>
            )}

            <Button
              type="submit"
              className="w-full h-11 font-bold text-sm mt-1"
              disabled={loginMutation.isPending}
              style={{ background: "linear-gradient(135deg,#c8102e 0%,#a00d24 100%)" }}
            >
              {loginMutation.isPending ? "Memuat..." : "Masuk"}
            </Button>
          </form>
        </div>

        <p className="text-center text-xs text-white/25 mt-6">
          © {new Date().getFullYear()} Bimbel Attin Indonesia
        </p>
      </motion.div>
    </div>
  );
}

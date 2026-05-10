import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAdminLogin } from "@workspace/api-client-react";
import { useState } from "react";
import { useLocation } from "wouter";
import { GraduationCap, Info } from "lucide-react";
import { setAuth } from "@/lib/auth";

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
          // Marketing users go directly to registrations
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
    <div className="min-h-screen flex items-center justify-center bg-muted/30 px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center space-y-2">
          <div className="flex justify-center mb-4">
            <div className="w-12 h-12 bg-primary/10 text-primary rounded-full flex items-center justify-center">
              <GraduationCap className="w-6 h-6" />
            </div>
          </div>
          <CardTitle className="text-2xl">Login Admin</CardTitle>
          <CardDescription>
            Masuk untuk mengelola portal Bimbel Attin
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="username">Username</Label>
              <Input
                id="username"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <Button
              type="submit"
              className="w-full"
              disabled={loginMutation.isPending}
            >
              {loginMutation.isPending ? "Memuat..." : "Masuk"}
            </Button>
            {loginMutation.isError && (
              <p className="text-sm text-destructive text-center">
                Username atau password salah. Periksa kembali kredensial Anda.
              </p>
            )}
          </form>
          <div className="mt-5 p-3 bg-muted/50 rounded-lg flex gap-2 text-xs text-muted-foreground">
            <Info className="w-3.5 h-3.5 mt-0.5 shrink-0" />
            <span>
              Super admin: <strong>admin</strong> &middot; Admin cabang: username sesuai nama cabang &middot; Tim marketing: username dari koordinator
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

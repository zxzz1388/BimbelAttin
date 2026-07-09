import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { MathJaxContext } from "better-react-mathjax";
import { useEffect } from "react";
import NotFound from "@/pages/not-found";

import Home from "@/pages/home";
import ProgramPage from "@/pages/program";
import CabangPage from "@/pages/cabang";
import VideoPage from "@/pages/video";
import GaleriPage from "@/pages/galeri";
import LulusanPage from "@/pages/lulusan";
import AplikasiPage from "@/pages/aplikasi";
import DaftarPage from "@/pages/daftar";
import TryoutListPage from "@/pages/tryout-list";
import TryoutRunnerPage from "@/pages/tryout-runner";

import AdminLogin from "@/pages/admin-login";
import AdminDashboard from "@/pages/admin/dashboard";
import AdminPendaftaran from "@/pages/admin/pendaftaran";
import AdminCabang from "@/pages/admin/cabang";
import AdminVideo from "@/pages/admin/video";
import AdminGaleri from "@/pages/admin/galeri";
import AdminLulusan from "@/pages/admin/lulusan";
import AdminDiskon from "@/pages/admin/diskon";
import AdminTryout from "@/pages/admin/tryout";
import AdminApps from "@/pages/admin/apps";
import AdminMarketing from "@/pages/admin/marketing";
import AdminPengaturan from "@/pages/admin/pengaturan";
import AdminPembayaran from "@/pages/admin/pembayaran";
import AdminProgram from "@/pages/admin/program";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30_000, refetchOnWindowFocus: false },
  },
});

function ThemeProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const saved = localStorage.getItem("theme");
    const dark = saved ? saved === "dark" : true;
    document.documentElement.classList.toggle("dark", dark);
  }, []);
  return <>{children}</>;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/program" component={ProgramPage} />
      <Route path="/cabang" component={CabangPage} />
      <Route path="/video" component={VideoPage} />
      <Route path="/galeri" component={GaleriPage} />
      <Route path="/lulusan" component={LulusanPage} />
      <Route path="/aplikasi" component={AplikasiPage} />
      <Route path="/daftar" component={DaftarPage} />
      <Route path="/tryout" component={TryoutListPage} />
      <Route path="/tryout/:id" component={TryoutRunnerPage} />

      <Route path="/admin/login" component={AdminLogin} />
      <Route path="/admin" component={AdminDashboard} />
      <Route path="/admin/pendaftaran" component={AdminPendaftaran} />
      <Route path="/admin/pembayaran" component={AdminPembayaran} />
      <Route path="/admin/cabang" component={AdminCabang} />
      <Route path="/admin/program" component={AdminProgram} />
      <Route path="/admin/video" component={AdminVideo} />
      <Route path="/admin/galeri" component={AdminGaleri} />
      <Route path="/admin/lulusan" component={AdminLulusan} />
      <Route path="/admin/diskon" component={AdminDiskon} />
      <Route path="/admin/tryout" component={AdminTryout} />
      <Route path="/admin/apps" component={AdminApps} />
      <Route path="/admin/marketing" component={AdminMarketing} />
      <Route path="/admin/pengaturan" component={AdminPengaturan} />

      <Route component={NotFound} />
    </Switch>
  );
}

const mathJaxConfig = {
  loader: { load: ["input/tex", "output/chtml"] },
  tex: {
    inlineMath: [["$", "$"], ["\\(", "\\)"]],
    displayMath: [["$$", "$$"], ["\\[", "\\]"]],
  },
};

function App() {
  return (
    <ThemeProvider>
      <MathJaxContext config={mathJaxConfig} version={3}>
        <QueryClientProvider client={queryClient}>
          <TooltipProvider>
            <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
              <Router />
            </WouterRouter>
            <Toaster />
          </TooltipProvider>
        </QueryClientProvider>
      </MathJaxContext>
    </ThemeProvider>
  );
}

export default App;

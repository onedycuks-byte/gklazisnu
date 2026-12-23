import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useEffect } from "react";
import { trackEvent } from "@/hooks/useAnalytics";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import Admin from "./pages/Admin";
import Laporan from "./pages/Laporan";
import Berita from "./pages/Berita";
import Kontak from "./pages/Kontak";
import ProgramDetail from "./pages/ProgramDetail";
import Programs from "./pages/Programs";
import AiChat from "./pages/AiChat";
import Diskusi from "./pages/Diskusi";
import Santunan from "./pages/Santunan";
import Edukasi from "./pages/Edukasi";
import Maulid from "./pages/Maulid";
import StaffLogin from "./pages/StaffLogin";
import GalangDana from "./pages/GalangDana";
import Penggalangan from "./pages/Penggalangan";
import PenggalanganDetail from "./pages/PenggalanganDetail";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const AppInstallTracker = () => {
  useEffect(() => {
    const handler = () => {
      trackEvent("pwa_install", window.location.pathname);
    };
    window.addEventListener("appinstalled", handler);
    return () => window.removeEventListener("appinstalled", handler);
  }, []);
  return null;
};

const App = () => (
  <ThemeProvider>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <ThemeToggle />
          <AppInstallTracker />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/admin" element={<Admin />} />
              <Route path="/laporan" element={<Laporan />} />
              <Route path="/berita" element={<Berita />} />
              <Route path="/kontak" element={<Kontak />} />
              <Route path="/program" element={<Programs />} />
              <Route path="/program/:id" element={<ProgramDetail />} />
              <Route path="/ai-chat" element={<AiChat />} />
              <Route path="/diskusi" element={<Diskusi />} />
              <Route path="/santunan" element={<Santunan />} />
              <Route path="/edukasi" element={<Edukasi />} />
              <Route path="/maulid" element={<Maulid />} />
              <Route path="/staff-login" element={<StaffLogin />} />
              <Route path="/galang-dana" element={<GalangDana />} />
              <Route path="/penggalangan" element={<Penggalangan />} />
              <Route path="/penggalangan/:id" element={<PenggalanganDetail />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  </ThemeProvider>
);

export default App;

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/hooks/useAuth";
import { ScrollToTop } from "./components/ScrollToTop";
import Index from "./pages/Index.tsx";
import Auth from "./pages/Auth.tsx";
import Browse from "./pages/Browse.tsx";
import ServiceDetail from "./pages/ServiceDetail.tsx";
import SellerProfile from "./pages/SellerProfile.tsx";
import Dashboard from "./pages/Dashboard.tsx";
import Messages from "./pages/Messages.tsx";
import Jobs from "./pages/Jobs.tsx";
import JobDetail from "./pages/JobDetail.tsx";
import About from "./pages/About.tsx";
import HowItWorks from "./pages/HowItWorks.tsx";
import Terms from "./pages/Terms.tsx";
import Admin from "./pages/Admin.tsx";
import Learn from "./pages/Learn.tsx";
import CourseDetail from "./pages/CourseDetail.tsx";
import EmployerDashboard from "./pages/EmployerDashboard.tsx";
import Leaderboard from "./pages/Leaderboard.tsx";
import Wallet from "./pages/Wallet.tsx";
import EcoAiHub from "./pages/EcoAiHub.tsx";
import NotFound from "./pages/NotFound.tsx";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <ScrollToTop />
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/browse" element={<Browse />} />
            <Route path="/learn" element={<Learn />} />
            <Route path="/learn/:slug" element={<CourseDetail />} />
            <Route path="/employer" element={<EmployerDashboard />} />
            <Route path="/leaderboard" element={<Leaderboard />} />
            <Route path="/wallet" element={<Wallet />} />
            <Route path="/eco-ai" element={<EcoAiHub />} />
            <Route path="/service/:id" element={<ServiceDetail />} />
            <Route path="/seller/:id" element={<SellerProfile />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/messages" element={<Messages />} />
            <Route path="/messages/:conversationId" element={<Messages />} />
            <Route path="/jobs" element={<Jobs />} />
            <Route path="/jobs/:id" element={<JobDetail />} />
            <Route path="/about" element={<About />} />
            <Route path="/how-it-works" element={<HowItWorks />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;

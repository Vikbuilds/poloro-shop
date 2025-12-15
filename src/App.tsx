import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import Hero from "./components/Hero";
import QuoteSection from "./components/QuoteSection";
import HowItWorks from "./components/HowItWorks";
import CameraShowcase from "./components/CameraShowcase";
import Gallery from "./components/Gallery";
import Footer from "./components/Footer";
import About from "./components/About";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          {/* Landing Page Route */}
          <Route path="/" element={
            <div className="landing-page-wrapper">
              <Hero />
              <QuoteSection />
              <HowItWorks />
              <CameraShowcase />
              <Gallery />
              <Footer />
            </div>
          } />

          {/* About Route */}
          <Route path="/about" element={
            <div className="landing-page-wrapper">
              <About />
              <Footer />
            </div>
          } />

          {/* Original App moved to /app */}
          <Route path="/app/*" element={<Index />} />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;

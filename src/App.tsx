import { lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Analytics } from "@vercel/analytics/react";
import Hero from "./components/Hero";
import QuoteSection from "./components/QuoteSection";
import HowItWorks from "./components/HowItWorks";
import CameraShowcase from "./components/CameraShowcase";
import Gallery from "./components/Gallery";
import Footer from "./components/Footer";

const Index = lazy(() => import("./pages/Index"));
const About = lazy(() => import("./components/About"));
const NotFound = lazy(() => import("./pages/NotFound"));

const queryClient = new QueryClient();

const PageLoader = () => (
  <div className="min-h-screen bg-background flex items-center justify-center">
    <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
  </div>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <Analytics />
      <BrowserRouter>
        <Suspense fallback={<PageLoader />}>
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
        </Suspense>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;

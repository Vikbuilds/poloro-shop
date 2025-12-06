import { Link } from 'react-router-dom';
import { Camera, Sparkles, Download, Share2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import poloroLogo from '@/assets/poloro-logo.png';

const Landing = () => {
  return (
    <main className="min-h-screen bg-primary text-primary-foreground overflow-hidden">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 px-6 py-4 backdrop-blur-xl bg-primary/80 border-b border-primary-foreground/10">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img 
              src={poloroLogo} 
              alt="Poloro" 
              className="h-8 w-auto mix-blend-difference"
            />
          </div>
          <Link to="/camera">
            <Button 
              variant="outline" 
              className="rounded-full border-primary-foreground/20 bg-primary-foreground/10 text-primary-foreground hover:bg-primary-foreground hover:text-primary transition-all duration-300"
            >
              Open Camera
            </Button>
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen flex flex-col items-center justify-center px-6 pt-20">
        {/* Animated gradient orb */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full bg-gradient-to-br from-accent/30 via-accent/10 to-transparent blur-3xl animate-pulse-slow" />
        
        <div className="relative z-10 text-center max-w-4xl mx-auto">
          {/* Logo */}
          <div className="mb-8 animate-fade-in-hero">
            <img 
              src={poloroLogo} 
              alt="Poloro" 
              className="h-20 sm:h-28 w-auto mx-auto mix-blend-difference"
            />
          </div>

          {/* Tagline */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-semibold tracking-tight mb-6 animate-fade-in-hero animation-delay-100">
            Instant memories.
            <br />
            <span className="text-primary-foreground/60">Timeless style.</span>
          </h1>

          <p className="text-lg sm:text-xl text-primary-foreground/60 max-w-2xl mx-auto mb-10 animate-fade-in-hero animation-delay-200">
            Transform your photos into beautiful Polaroid-style prints. 
            No sign-up required. Just capture, customize, and share.
          </p>

          {/* CTA Button */}
          <div className="animate-fade-in-hero animation-delay-300">
            <Link to="/camera">
              <Button 
                size="lg"
                className="rounded-full bg-primary-foreground text-primary hover:bg-primary-foreground/90 px-8 py-6 text-lg font-medium shadow-2xl shadow-primary-foreground/20 transition-all duration-300 hover:scale-105 hover:shadow-primary-foreground/30"
              >
                <Camera className="w-5 h-5 mr-2" />
                Start Creating
              </Button>
            </Link>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce-slow">
          <div className="w-6 h-10 rounded-full border-2 border-primary-foreground/30 flex items-start justify-center p-2">
            <div className="w-1.5 h-3 bg-primary-foreground/50 rounded-full animate-scroll-indicator" />
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="relative py-32 px-6">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl sm:text-5xl font-semibold text-center mb-4 animate-fade-in-scroll">
            Everything you need.
          </h2>
          <p className="text-primary-foreground/60 text-center text-lg mb-20 animate-fade-in-scroll animation-delay-100">
            Simple, powerful, and completely free.
          </p>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="group p-8 rounded-3xl bg-primary-foreground/5 border border-primary-foreground/10 backdrop-blur-sm transition-all duration-500 hover:bg-primary-foreground/10 hover:scale-105 hover:border-primary-foreground/20 animate-fade-in-scroll animation-delay-200">
              <div className="w-14 h-14 rounded-2xl bg-accent/20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                <Sparkles className="w-7 h-7 text-accent" />
              </div>
              <h3 className="text-xl font-semibold mb-3">Vintage Filters</h3>
              <p className="text-primary-foreground/60 leading-relaxed">
                Choose from Classic, Vintage, Faded, and High Contrast filters for that authentic retro look.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="group p-8 rounded-3xl bg-primary-foreground/5 border border-primary-foreground/10 backdrop-blur-sm transition-all duration-500 hover:bg-primary-foreground/10 hover:scale-105 hover:border-primary-foreground/20 animate-fade-in-scroll animation-delay-300">
              <div className="w-14 h-14 rounded-2xl bg-accent/20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                <Download className="w-7 h-7 text-accent" />
              </div>
              <h3 className="text-xl font-semibold mb-3">Multiple Sizes</h3>
              <p className="text-primary-foreground/60 leading-relaxed">
                Export in small, medium, large, or custom sizes. Perfect for social media or printing.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="group p-8 rounded-3xl bg-primary-foreground/5 border border-primary-foreground/10 backdrop-blur-sm transition-all duration-500 hover:bg-primary-foreground/10 hover:scale-105 hover:border-primary-foreground/20 animate-fade-in-scroll animation-delay-400">
              <div className="w-14 h-14 rounded-2xl bg-accent/20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                <Share2 className="w-7 h-7 text-accent" />
              </div>
              <h3 className="text-xl font-semibold mb-3">Easy Sharing</h3>
              <p className="text-primary-foreground/60 leading-relaxed">
                Add captions and share directly to your favorite apps with one tap.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="relative py-32 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl sm:text-5xl font-semibold mb-6">
            Ready to create?
          </h2>
          <p className="text-primary-foreground/60 text-lg mb-10">
            No downloads. No accounts. Just open and shoot.
          </p>
          <Link to="/camera">
            <Button 
              size="lg"
              className="rounded-full bg-primary-foreground text-primary hover:bg-primary-foreground/90 px-10 py-6 text-lg font-medium shadow-2xl shadow-primary-foreground/20 transition-all duration-300 hover:scale-105"
            >
              Open Poloro
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-6 border-t border-primary-foreground/10">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <img 
            src={poloroLogo} 
            alt="Poloro" 
            className="h-6 w-auto mix-blend-difference opacity-60"
          />
          <p className="text-sm text-primary-foreground/40">
            Photos are saved locally in your browser
          </p>
        </div>
      </footer>
    </main>
  );
};

export default Landing;

import { PolaroidCamera } from '@/components/PolaroidCamera';

const Index = () => {
  return (
    <main className="min-h-screen bg-background flex flex-col items-center justify-center p-4 sm:p-8">
      {/* Header */}
      <header className="text-center mb-8">
        <h1 className="text-2xl sm:text-3xl font-semibold text-foreground mb-2 tracking-tight">
          Instant Camera
        </h1>
        <p className="text-sm text-muted-foreground">
          Capture moments, watch them develop
        </p>
      </header>

      {/* Camera */}
      <PolaroidCamera />

      {/* Footer */}
      <footer className="mt-12 text-center">
        <p className="text-xs text-muted-foreground/60">
          Photos are saved locally in your browser
        </p>
      </footer>
    </main>
  );
};

export default Index;

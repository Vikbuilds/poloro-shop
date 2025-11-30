import { PolaroidCamera } from '@/components/PolaroidCamera';

const Index = () => {
  return (
    <main className="min-h-screen bg-background flex flex-col items-center justify-center p-4 sm:p-8">
      {/* Header */}
      <header className="text-center mb-8">
        <h1 className="font-handwritten text-3xl sm:text-4xl md:text-5xl text-foreground mb-2 leading-relaxed">
          Tap the lens to take a polaroid of yourself!
        </h1>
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

import { PolaroidCamera } from '@/components/PolaroidCamera';
const Index = () => {
  return <main className="min-h-screen bg-background flex flex-col items-center justify-center p-4 sm:p-8">
      {/* Header */}
      <header className="text-center mb-8">
        
        <p className="text-sm text-muted-foreground font-serif">
          ​Capture moments, print the vibe !                         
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
    </main>;
};
export default Index;
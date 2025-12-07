import { PolaroidCamera } from '@/components/PolaroidCamera';
import poloroLogo from '@/assets/poloro-logo.png';

const Index = () => {
  return <main className="min-h-screen bg-background flex flex-col items-center justify-center p-4 sm:p-8">
      {/* Header */}
      <header className="text-center mb-8">
        <img 
          src={poloroLogo} 
          alt="Poloro - Polaroid-style instant camera" 
          className="h-12 sm:h-14 mx-auto mb-2"
          width="140"
          height="56"
        />
        <p className="font-handwritten text-lg sm:text-xl text-foreground/70 italic">
          Capture The Candid
        </p>
      </header>

      {/* Camera */}
      <PolaroidCamera />

      {/* Footer */}
      <footer className="mt-12 text-center">
        <p className="text-xs text-muted-foreground">
          Photos are saved locally in your browser
        </p>
      </footer>
    </main>;
};
export default Index;
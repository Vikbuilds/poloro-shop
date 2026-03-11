import { PolaroidCamera } from '@/components/PolaroidCamera';
import poloroLogo from '@/assets/poloro-logo.png';
import cameraDoodlesBg from '@/assets/camera-doodles-bg.png';
const Index = () => {
  return <main className="min-h-screen bg-background flex flex-col items-center justify-center p-4 sm:p-8 relative">
      {/* Doodle Background Pattern */}
      <div
        className="absolute inset-0 pointer-events-none z-0"
        style={{
          backgroundImage: `url(${cameraDoodlesBg})`,
          backgroundRepeat: 'repeat',
          backgroundSize: '300px 300px',
          opacity: 0.12,
        }}
      />
      {/* Header */}
      <header className="text-center mb-8">
        <img src={poloroLogo} alt="Poloro - Polaroid-style instant camera" width="140" height="56" className="h-12 sm:h-14 mx-auto mb-2 object-cover" />
        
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
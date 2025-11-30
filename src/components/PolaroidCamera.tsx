import { useState, useRef, useCallback, useEffect } from 'react';
import { CameraLens } from './CameraLens';
import { ShutterButton } from './ShutterButton';
import { CameraControls } from './CameraControls';
import { PolaroidPhoto } from './PolaroidPhoto';
import { PhotoGallery } from './PhotoGallery';
import { cn } from '@/lib/utils';

export interface Photo {
  id: string;
  dataUrl: string;
  timestamp: Date;
}

export function PolaroidCamera() {
  const [isCapturing, setIsCapturing] = useState(false);
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
  const [isDeveloping, setIsDeveloping] = useState(false);
  const [filmCount, setFilmCount] = useState(1000);
  const [flashEnabled, setFlashEnabled] = useState(false);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [isFlipping, setIsFlipping] = useState(false);
  const [showGallery, setShowGallery] = useState(false);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [photos, setPhotos] = useState<Photo[]>(() => {
    const saved = localStorage.getItem('polaroid-photos');
    return saved ? JSON.parse(saved) : [];
  });
  const [showFlash, setShowFlash] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const photoRef = useRef<HTMLDivElement>(null);

  // Save photos to localStorage
  useEffect(() => {
    localStorage.setItem('polaroid-photos', JSON.stringify(photos));
  }, [photos]);

  // Auto-scroll to photo when it's being developed
  useEffect(() => {
    if (capturedPhoto && photoRef.current) {
      setTimeout(() => {
        photoRef.current?.scrollIntoView({ 
          behavior: 'smooth', 
          block: 'center' 
        });
      }, 600); // Wait for paper eject animation to start
    }
  }, [capturedPhoto]);

  const capturePhoto = useCallback(() => {
    if (!videoRef.current || !canvasRef.current || isCapturing || !isCameraActive) return;

    setIsCapturing(true);
    
    // Flash effect
    if (flashEnabled) {
      setShowFlash(true);
      setTimeout(() => setShowFlash(false), 200);
    }

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    if (!ctx) return;

    // Set canvas dimensions to match video
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;

    // Draw the video frame
    ctx.drawImage(video, 0, 0);

    // Apply warm Polaroid filter
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;
    
    for (let i = 0; i < data.length; i += 4) {
      // Warm tone adjustment
      data[i] = Math.min(255, data[i] * 1.05); // Red
      data[i + 1] = Math.min(255, data[i + 1] * 1.02); // Green
      data[i + 2] = Math.max(0, data[i + 2] * 0.95); // Blue (reduce for warmth)
      
      // Flash brightness boost
      if (flashEnabled) {
        data[i] = Math.min(255, data[i] * 1.15);
        data[i + 1] = Math.min(255, data[i + 1] * 1.15);
        data[i + 2] = Math.min(255, data[i + 2] * 1.15);
      }
    }
    
    ctx.putImageData(imageData, 0, 0);

    const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
    
    // Simulate shutter delay
    setTimeout(() => {
      setCapturedPhoto(dataUrl);
      setIsDeveloping(true);
      setFilmCount(prev => Math.max(0, prev - 1));

      // Development complete
      setTimeout(() => {
        setIsDeveloping(false);
        const newPhoto: Photo = {
          id: Date.now().toString(),
          dataUrl,
          timestamp: new Date(),
        };
        setPhotos(prev => [newPhoto, ...prev]);
      }, 3500);

      setIsCapturing(false);
    }, 100);
  }, [isCapturing, flashEnabled, isCameraActive]);

  const handleRetake = () => {
    setCapturedPhoto(null);
    setIsDeveloping(false);
  };

  const handleFlipCamera = () => {
    setIsFlipping(true);
    setTimeout(() => {
      setFacingMode(prev => prev === 'user' ? 'environment' : 'user');
      setIsFlipping(false);
    }, 200);
  };

  const handleDownload = () => {
    if (!capturedPhoto) return;
    
    const link = document.createElement('a');
    link.href = capturedPhoto;
    link.download = `polaroid-${Date.now()}.jpg`;
    link.click();
  };

  const handleActivateCamera = () => {
    setIsCameraActive(true);
  };

  if (showGallery) {
    return (
      <PhotoGallery
        photos={photos}
        onClose={() => setShowGallery(false)}
        onDelete={(id) => setPhotos(prev => prev.filter(p => p.id !== id))}
      />
    );
  }

  return (
    <div className="relative flex flex-col items-center gap-8">
      {/* Camera Body with 3D perspective */}
      <div
        className={cn(
          "relative camera-body-3d",
          "w-[320px] sm:w-[360px] md:w-[400px]",
          isFlipping && "animate-camera-flip"
        )}
      >
        {/* Main camera body */}
        <div
          className={cn(
            "relative camera-body-gradient rounded-3xl p-6 shadow-camera",
            "border border-foreground/10"
          )}
          style={{
            transformStyle: 'preserve-3d',
          }}
        >
          {/* Flash overlay */}
          {showFlash && (
            <div className="absolute inset-0 bg-white rounded-3xl animate-flash z-50 pointer-events-none" />
          )}

          {/* Top section */}
          <div className="flex items-center justify-between mb-4">
            {/* Film counter */}
            <div className="bg-camera-body-light rounded px-2 py-1 shadow-camera-inner">
              <span className="font-mono text-xs text-muted-foreground">{filmCount}</span>
            </div>

            {/* Flash indicator */}
            <div className={cn(
              "w-8 h-8 rounded-lg bg-camera-body-light shadow-camera-inner flex items-center justify-center",
              flashEnabled && "ring-2 ring-accent/50"
            )}>
              <div className={cn(
                "w-4 h-4 rounded-sm",
                flashEnabled 
                  ? "bg-gradient-to-br from-yellow-300 to-amber-500" 
                  : "bg-muted-foreground/30"
              )} />
            </div>

            {/* Viewfinder */}
            <div className="w-10 h-10 rounded-full bg-camera-body-light shadow-camera-inner flex items-center justify-center">
              <div className="w-6 h-6 rounded-full bg-gradient-to-br from-slate-700 to-slate-900 shadow-lens" />
            </div>
          </div>

          {/* Lens Section */}
          <div className="flex justify-center mb-4">
            <CameraLens
              videoRef={videoRef}
              facingMode={facingMode}
              isCapturing={isCapturing}
              isActive={isCameraActive}
              onActivate={handleActivateCamera}
            />
          </div>

          {/* Controls Row */}
          <div className="flex items-center justify-between px-4">
            <ShutterButton onClick={capturePhoto} disabled={isCapturing || !!capturedPhoto || !isCameraActive} />
            
            <CameraControls
              flashEnabled={flashEnabled}
              onFlashToggle={() => setFlashEnabled(!flashEnabled)}
              onFlipCamera={handleFlipCamera}
              onOpenGallery={() => setShowGallery(true)}
              galleryCount={photos.length}
            />
          </div>

          {/* Rainbow Stripe */}
          <div className="absolute left-1/2 -translate-x-1/2 bottom-20 w-2 h-20 rainbow-stripe rounded-full" />

          {/* Bottom section - Branding */}
          <div className="mt-6 pt-4 border-t border-foreground/5">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium tracking-wider text-muted-foreground/70">polaroid</span>
              <span className="text-[10px] text-muted-foreground/50">NOW+</span>
            </div>
          </div>
        </div>

        {/* 3D Front-leaning bottom part (film slot area) */}
        <div 
          className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-[85%] h-6 bg-camera-body rounded-b-2xl"
          style={{
            transform: 'translateX(-50%) perspective(500px) rotateX(-25deg)',
            boxShadow: '0 8px 20px rgba(0,0,0,0.3), inset 0 2px 4px rgba(255,255,255,0.05)',
          }}
        >
          {/* Paper slot */}
          <div className="absolute top-1 left-1/2 -translate-x-1/2 w-[70%] h-2 bg-black/30 rounded-full" />
        </div>
      </div>

      {/* Captured Photo */}
      {capturedPhoto && (
        <div ref={photoRef}>
          <PolaroidPhoto
            imageUrl={capturedPhoto}
            isDeveloping={isDeveloping}
            timestamp={new Date()}
            onRetake={handleRetake}
            onDownload={handleDownload}
          />
        </div>
      )}

      {/* Hidden canvas for capture */}
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
}

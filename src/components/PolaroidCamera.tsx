import { useState, useRef, useCallback, useEffect } from 'react';
import { CameraLens } from './CameraLens';
import { ShutterButton } from './ShutterButton';
import { CameraControls } from './CameraControls';
import { PolaroidPhoto } from './PolaroidPhoto';
import { PhotoGallery } from './PhotoGallery';
import { FilterSelector } from './FilterSelector';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { useCameraSounds } from '@/hooks/useCameraSounds';
import { applyPolaroidFilter, FilterType } from '@/utils/polaroidFilters';

export interface Photo {
  id: string;
  dataUrl: string;
  polaroidUrl: string;
  timestamp: Date;
}

export function PolaroidCamera() {
  const [isCapturing, setIsCapturing] = useState(false);
  const [capturedPhoto, setCapturedPhoto] = useState<{ raw: string; polaroid: string } | null>(null);
  const [isDeveloping, setIsDeveloping] = useState(false);
  const [filmCount, setFilmCount] = useState(1000);
  const [flashEnabled, setFlashEnabled] = useState(false);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [isFlipping, setIsFlipping] = useState(false);
  const [showGallery, setShowGallery] = useState(false);
  const [photos, setPhotos] = useState<Photo[]>(() => {
    const saved = localStorage.getItem('polaroid-photos');
    return saved ? JSON.parse(saved) : [];
  });
  const [showFlash, setShowFlash] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const polaroidCanvasRef = useRef<HTMLCanvasElement>(null);
  const { playShutterSound, playPaperEjectionSound } = useCameraSounds();
  const [selectedFilter, setSelectedFilter] = useState<FilterType>('none');

  useEffect(() => {
    localStorage.setItem('polaroid-photos', JSON.stringify(photos));
  }, [photos]);

  const generatePolaroidImage = useCallback((imageDataUrl: string, timestamp: Date): Promise<string> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const canvas = polaroidCanvasRef.current;
        if (!canvas) return resolve(imageDataUrl);
        
        // Polaroid dimensions (3.5" x 4.2" ratio = ~0.833)
        const polaroidWidth = 600;
        const polaroidHeight = 720;
        const borderSide = 40;
        const borderTop = 40;
        const borderBottom = 100;
        const photoWidth = polaroidWidth - (borderSide * 2);
        const photoHeight = polaroidHeight - borderTop - borderBottom;
        
        canvas.width = polaroidWidth;
        canvas.height = polaroidHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) return resolve(imageDataUrl);
        
        // White background (Polaroid frame)
        ctx.fillStyle = '#FEFEFA';
        ctx.fillRect(0, 0, polaroidWidth, polaroidHeight);
        
        // Add subtle texture/shadow to frame
        ctx.shadowColor = 'rgba(0, 0, 0, 0.1)';
        ctx.shadowBlur = 2;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 1;
        
        // Draw the photo centered
        const imgAspect = img.width / img.height;
        const frameAspect = photoWidth / photoHeight;
        let drawWidth, drawHeight, drawX, drawY;
        
        if (imgAspect > frameAspect) {
          drawHeight = photoHeight;
          drawWidth = photoHeight * imgAspect;
          drawX = borderSide - (drawWidth - photoWidth) / 2;
          drawY = borderTop;
        } else {
          drawWidth = photoWidth;
          drawHeight = photoWidth / imgAspect;
          drawX = borderSide;
          drawY = borderTop - (drawHeight - photoHeight) / 2;
        }
        
        // Clip to photo area
        ctx.save();
        ctx.beginPath();
        ctx.rect(borderSide, borderTop, photoWidth, photoHeight);
        ctx.clip();
        ctx.drawImage(img, drawX, drawY, drawWidth, drawHeight);
        ctx.restore();
        
        // Reset shadow
        ctx.shadowColor = 'transparent';
        ctx.shadowBlur = 0;
        
        // Add timestamp in handwritten style
        ctx.font = '24px Caveat, cursive';
        ctx.fillStyle = '#2a2a2a';
        ctx.textAlign = 'left';
        const formattedDate = format(timestamp, "MMM dd, yyyy • hh:mm a");
        ctx.fillText(formattedDate, borderSide + 10, polaroidHeight - 35);
        
        resolve(canvas.toDataURL('image/jpeg', 0.95));
      };
      img.src = imageDataUrl;
    });
  }, []);

  const capturePhoto = useCallback(async () => {
    if (!videoRef.current || !canvasRef.current || isCapturing) return;
    setIsCapturing(true);

    // Play shutter sound
    playShutterSound();

    if (flashEnabled) {
      setShowFlash(true);
      setTimeout(() => setShowFlash(false), 200);
    }

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    ctx.drawImage(video, 0, 0);

    // Apply selected Polaroid filter
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    applyPolaroidFilter(imageData, selectedFilter, flashEnabled);
    ctx.putImageData(imageData, 0, 0);
    const rawDataUrl = canvas.toDataURL('image/jpeg', 0.92);
    const timestamp = new Date();

    // Generate Polaroid framed image
    const polaroidDataUrl = await generatePolaroidImage(rawDataUrl, timestamp);

    setTimeout(() => {
      // Play paper ejection sound
      playPaperEjectionSound();
      
      setIsPrinting(true);
      setCapturedPhoto({ raw: rawDataUrl, polaroid: polaroidDataUrl });
      setIsDeveloping(true);
      setFilmCount(prev => Math.max(0, prev - 1));

      setTimeout(() => {
        setIsDeveloping(false);
        setIsPrinting(false);
        const newPhoto: Photo = {
          id: Date.now().toString(),
          dataUrl: rawDataUrl,
          polaroidUrl: polaroidDataUrl,
          timestamp
        };
        setPhotos(prev => [newPhoto, ...prev]);
      }, 3500);
      
      setIsCapturing(false);
    }, 100);
  }, [isCapturing, flashEnabled, selectedFilter, generatePolaroidImage, playShutterSound, playPaperEjectionSound]);

  const handleRetake = () => {
    setCapturedPhoto(null);
    setIsDeveloping(false);
    setIsPrinting(false);
  };

  const handleFlipCamera = () => {
    setIsFlipping(true);
    setTimeout(() => {
      setFacingMode(prev => prev === 'user' ? 'environment' : 'user');
      setIsFlipping(false);
    }, 200);
  };

  if (showGallery) {
    return <PhotoGallery photos={photos} onClose={() => setShowGallery(false)} onDelete={id => setPhotos(prev => prev.filter(p => p.id !== id))} />;
  }

  return (
    <div className="relative flex flex-col items-center gap-2">
      {/* Camera Body */}
      <div 
        className={cn(
          "relative camera-body-gradient rounded-3xl p-6 shadow-camera",
          "border border-foreground/10",
          "w-[340px] sm:w-[380px] md:w-[420px]",
          "transition-transform duration-[3000ms] ease-out",
          isPrinting && "translate-y-[-180px]",
          isFlipping && "animate-camera-flip"
        )} 
        style={{
          transform: isPrinting 
            ? 'perspective(1000px) rotateX(2deg) translateY(-180px)' 
            : 'perspective(1000px) rotateX(2deg)'
        }}
      >
        {/* Flash overlay */}
        {showFlash && <div className="absolute inset-0 bg-white rounded-3xl animate-flash z-50 pointer-events-none" />}

        {/* Top section */}
        <div className="flex items-center justify-between mb-4">
          <div className="bg-camera-body-light rounded px-2 py-1 shadow-camera-inner">
            <span className="font-mono text-xs text-muted-foreground">{filmCount}</span>
          </div>
          <div className="w-10 h-10 rounded-full bg-camera-body-light shadow-camera-inner flex items-center justify-center">
            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-slate-700 to-slate-900 shadow-lens" />
          </div>
        </div>

        {/* Lens Section */}
        <div className="flex justify-center mb-4">
          <CameraLens videoRef={videoRef} facingMode={facingMode} isCapturing={isCapturing} />
        </div>

        {/* Controls Row */}
        <div className="flex items-center justify-between mx-0 shadow-none px-[7px] py-0 my-[52px]">
          <ShutterButton onClick={capturePhoto} disabled={isCapturing || !!capturedPhoto} />
          <div className="flex items-center gap-2">
            <FilterSelector 
              selectedFilter={selectedFilter}
              onFilterChange={setSelectedFilter}
            />
            <CameraControls 
              flashEnabled={flashEnabled} 
              onFlashToggle={() => setFlashEnabled(!flashEnabled)} 
              onFlipCamera={handleFlipCamera} 
              onOpenGallery={() => setShowGallery(true)} 
              galleryCount={photos.length} 
            />
          </div>
        </div>

        {/* Rainbow Stripe */}
        <div className="absolute left-1/2 -translate-x-1/2 bottom-20 w-2 h-20 rainbow-stripe rounded-full my-[60px]" />

        {/* Bottom section - Branding */}
        <div className="mt-6 pt-4 border-t border-foreground/5">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium tracking-wider text-muted-foreground/70">polaroid</span>
            <span className="text-[10px] text-muted-foreground/50">NOW+</span>
          </div>
        </div>

        {/* Paper Slot */}
        <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-[70%] h-3 bg-camera-body rounded-b-lg shadow-inner" />
      </div>

      {/* Captured Photo - slides up from below camera */}
      {capturedPhoto && (
        <div 
          className={cn(
            "transition-all duration-700 ease-out",
            isPrinting ? "animate-polaroid-print" : ""
          )}
        >
          <PolaroidPhoto 
            imageUrl={capturedPhoto.raw}
            polaroidUrl={capturedPhoto.polaroid}
            isDeveloping={isDeveloping} 
            timestamp={new Date()} 
            onRetake={handleRetake} 
          />
        </div>
      )}

      {/* Hidden canvases for capture */}
      <canvas ref={canvasRef} className="hidden" />
      <canvas ref={polaroidCanvasRef} className="hidden" />
    </div>
  );
}
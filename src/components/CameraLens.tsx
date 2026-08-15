import { useEffect, RefObject, useState } from 'react';
import { cn } from '@/lib/utils';
import { FilterType } from '@/utils/polaroidFilters';

interface CameraLensProps {
  videoRef: RefObject<HTMLVideoElement>;
  facingMode: 'user' | 'environment';
  isCapturing: boolean;
  isActivated: boolean;
  onActivate: () => void;
  selectedFilter?: FilterType;
}

const filterStyles: Record<FilterType, string> = {
  none: 'none',
  bw: 'grayscale(1) contrast(1.2)',
  vintage: 'sepia(0.6) contrast(0.9) brightness(1.05)',
  faded: 'saturate(0.4) brightness(1.25)',
  highcontrast: 'contrast(1.5) saturate(1.3)',
};

export function CameraLens({ videoRef, facingMode, isCapturing, isActivated, onActivate, selectedFilter = 'none' }: CameraLensProps) {
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isActivated) return;

    let currentStream: MediaStream | null = null;

    async function startCamera() {
      if (!navigator?.mediaDevices?.getUserMedia) {
        setHasPermission(false);
        setError('Camera not supported in this browser context');
        return;
      }

      try {
        // Stop any active stream first
        if (videoRef.current?.srcObject) {
          const activeTracks = (videoRef.current.srcObject as MediaStream).getTracks();
          activeTracks.forEach(track => track.stop());
        }

        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode,
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
        });
        
        currentStream = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          setHasPermission(true);
          setError(null);
        }
      } catch (err) {
        console.error('Camera access error:', err);
        setHasPermission(false);
        setError('Camera access denied or unavailable');
      }
    }

    startCamera();

    return () => {
      if (currentStream) {
        currentStream.getTracks().forEach(track => track.stop());
      }
      if (videoRef.current?.srcObject) {
        const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
        tracks.forEach(track => track.stop());
      }
    };
  }, [facingMode, videoRef, isActivated]);

  return (
    <div className="relative">
      {/* Outer black ring (simulating the profound black lens area of OP-CAM) */}
      <div className="p-1 rounded-full bg-[#111] shadow-[0_8px_16px_rgba(0,0,0,0.5),inset_0_-2px_4px_rgba(255,255,255,0.1)]">
        {/* Lens aperture ring */}
        <div 
          className="relative w-[160px] h-[160px] sm:w-[180px] sm:h-[180px] md:w-[200px] md:h-[200px] rounded-full overflow-hidden bg-black shadow-[inset_0_10px_30px_rgba(0,0,0,1)] cursor-pointer"
          onClick={!isActivated ? onActivate : undefined}
        >
          {/* Video feed */}
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={cn(
                "absolute inset-0 w-full h-full object-cover transition-[filter] duration-300",
                facingMode === 'user' && "scale-x-[-1]",
                isCapturing && "opacity-90"
              )}
              style={{ filter: filterStyles[selectedFilter] }}
            />
            
            {/* No camera fallback */}
            {isActivated && hasPermission === false && (
              <div className="absolute inset-0 bg-gradient-to-br from-slate-700 via-slate-800 to-slate-900 flex items-center justify-center">
                <div className="text-center p-4">
                  <div className="w-8 h-8 mx-auto mb-2 rounded-full bg-muted-foreground/20 flex items-center justify-center">
                    <svg className="w-4 h-4 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  </div>
                  <p className="text-xs text-muted-foreground">{error}</p>
                </div>
              </div>
            )}

            {/* Loading state - only when activated */}
            {isActivated && hasPermission === null && (
              <div className="absolute inset-0 bg-gradient-to-br from-slate-700 via-slate-800 to-slate-900 flex items-center justify-center">
                <div className="w-8 h-8 border-2 border-muted-foreground/20 border-t-muted-foreground rounded-full animate-spin" />
              </div>
            )}

            {/* Idle state - tap to activate */}
            {!isActivated && (
              <div className="absolute inset-0 bg-gradient-to-br from-slate-800 via-slate-900 to-black flex flex-col items-center justify-center gap-3">
                <div className="w-10 h-10 rounded-full border-2 border-white/20 flex items-center justify-center">
                  <svg className="w-5 h-5 text-white/50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                </div>
                <span className="font-mono text-[9px] text-white/40 tracking-[0.2em] uppercase">Tap to start</span>
              </div>
            )}

          {/* Lens coating reflection */}
          <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-transparent pointer-events-none" />
          
          {/* Capture freeze effect */}
          {isCapturing && (
            <div className="absolute inset-0 bg-white/20 pointer-events-none" />
          )}
          
          {/* Deep inner shadow to make lens look recessed */}
          <div className="absolute inset-0 rounded-full shadow-[inset_0_12px_24px_rgba(0,0,0,0.9)] pointer-events-none border border-white/5" />
        </div>
      </div>

      {/* Lens label text */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
        <div className="text-[6px] text-muted-foreground/40 font-medium tracking-wider whitespace-nowrap">
          POLAROID
        </div>
      </div>
    </div>
  );
}

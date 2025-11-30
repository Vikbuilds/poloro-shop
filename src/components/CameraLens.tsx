import { useEffect, RefObject, useState } from 'react';
import { cn } from '@/lib/utils';

interface CameraLensProps {
  videoRef: RefObject<HTMLVideoElement>;
  facingMode: 'user' | 'environment';
  isCapturing: boolean;
}

export function CameraLens({ videoRef, facingMode, isCapturing }: CameraLensProps) {
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function startCamera() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode,
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
        });
        
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          setHasPermission(true);
          setError(null);
        }
      } catch (err) {
        console.error('Camera access error:', err);
        setHasPermission(false);
        setError('Camera access denied');
      }
    }

    startCamera();

    return () => {
      if (videoRef.current?.srcObject) {
        const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
        tracks.forEach(track => track.stop());
      }
    };
  }, [facingMode, videoRef]);

  return (
    <div className="relative">
      {/* Outer metallic ring */}
      <div className="lens-ring p-2 rounded-full shadow-lg">
        {/* Inner lens bezel */}
        <div className="bg-camera-body p-1 rounded-full">
          {/* Lens aperture ring */}
          <div className="relative w-[140px] h-[140px] sm:w-[160px] sm:h-[160px] md:w-[180px] md:h-[180px] rounded-full overflow-hidden shadow-lens">
            {/* Video feed */}
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={cn(
                "absolute inset-0 w-full h-full object-cover",
                facingMode === 'user' && "scale-x-[-1]",
                isCapturing && "opacity-90"
              )}
            />
            
            {/* No camera fallback */}
            {hasPermission === false && (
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

            {/* Loading state */}
            {hasPermission === null && (
              <div className="absolute inset-0 bg-gradient-to-br from-slate-700 via-slate-800 to-slate-900 flex items-center justify-center">
                <div className="w-8 h-8 border-2 border-muted-foreground/20 border-t-muted-foreground rounded-full animate-spin" />
              </div>
            )}

            {/* Lens reflection overlay */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-transparent pointer-events-none" />
            
            {/* Capture freeze effect */}
            {isCapturing && (
              <div className="absolute inset-0 bg-white/20 pointer-events-none" />
            )}
          </div>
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

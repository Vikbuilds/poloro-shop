import { useState, useRef, useCallback } from 'react';
import { CameraLens } from './CameraLens';
import { ShutterButton } from './ShutterButton';
import { PolaroidPhoto } from './PolaroidPhoto';
import { PhotoGallery } from './PhotoGallery';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { useCameraSounds } from '@/hooks/useCameraSounds';
import { applyPolaroidFilter, FilterType } from '@/utils/polaroidFilters';
import { usePhotoStorage, Photo } from '@/hooks/usePhotoStorage';
import { Upload, Images } from 'lucide-react';
import { PhotoStrip } from './PhotoStrip';

export type { Photo };

export function PolaroidCamera() {
  const { photos, savePhoto, removePhoto, clearAll, updatePhoto } = usePhotoStorage();
  const [currentPhotoId, setCurrentPhotoId] = useState<string | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const [capturedPhoto, setCapturedPhoto] = useState<{
    raw: string;
    polaroid: string;
    timestamp: Date;
  } | null>(null);
  const [isDeveloping, setIsDeveloping] = useState(false);
  const [filmCount, setFilmCount] = useState(1000);
  const [flashEnabled, setFlashEnabled] = useState(false);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [isFlipping, setIsFlipping] = useState(false);
  const [showGallery, setShowGallery] = useState(false);
  const [showFlash, setShowFlash] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const polaroidCanvasRef = useRef<HTMLCanvasElement>(null);
  const printContainerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { playShutterSound } = useCameraSounds();
  const [selectedFilter, setSelectedFilter] = useState<FilterType>('none');
  // Photo Booth mode
  const [isBoothMode, setIsBoothMode] = useState(false);
  const [boothCountdown, setBoothCountdown] = useState<number | null>(null);
  const [boothPhotos, setBoothPhotos] = useState<string[]>([]);
  const [boothPhotoIndex, setBoothPhotoIndex] = useState(0);
  const [boothComplete, setBoothComplete] = useState(false);
  const [boothTimestamp, setBoothTimestamp] = useState<Date>(new Date());
  const boothSavedRef = useRef(false); // prevent double-save in StrictMode

  const handleBoothStripGenerated = useCallback(async (composedUrl: string) => {
    if (boothSavedRef.current) return;
    boothSavedRef.current = true;
    const id = `booth-${Date.now()}`;
    await savePhoto({
      id,
      dataUrl: composedUrl,     // composed strip image used as the thumbnail
      polaroidUrl: composedUrl, // same — stripped as a flat image 
      timestamp: boothTimestamp,
      type: 'booth',
    });
  }, [boothTimestamp, savePhoto]);
  const generatePolaroidImage = useCallback((imageDataUrl: string, timestamp: Date, includeTimestamp: boolean = true): Promise<string> => {
    return new Promise(resolve => {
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
        const photoWidth = polaroidWidth - borderSide * 2;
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

        if (includeTimestamp) {
          // Add timestamp in handwritten style
          ctx.font = '24px Caveat, cursive';
          ctx.fillStyle = '#2a2a2a';
          ctx.textAlign = 'left';
          const formattedDate = format(timestamp, "MMM dd, yyyy • hh:mm a");
          ctx.fillText(formattedDate, borderSide + 10, polaroidHeight - 35);

          // Add "Shot on poloro" watermark on the right
          ctx.font = 'italic 18px Caveat, cursive';
          ctx.fillStyle = 'rgba(60, 50, 40, 0.45)';
          ctx.textAlign = 'right';
          ctx.fillText('Shot on poloro', polaroidWidth - borderSide - 10, polaroidHeight - 35);
        }

        resolve(canvas.toDataURL('image/jpeg', 0.95));
      };
      img.src = imageDataUrl;
    });
  }, []);
  const startPrinting = useCallback((rawDataUrl: string, polaroidDataUrl: string, timestamp: Date) => {
    setIsPrinting(true);
    setCapturedPhoto({
      raw: rawDataUrl,
      polaroid: polaroidDataUrl,
      timestamp: timestamp
    });
    setIsDeveloping(true);
    setFilmCount(prev => Math.max(0, prev - 1));
    
    // Extremely smooth custom auto-scroll that tracks the 2.8s animation curve
    const startTime = performance.now();
    const startScroll = window.scrollY;
    
    const animateScroll = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / 2800, 1);
      
      // Custom easing matching the CSS cubic-bezier(0.22, 0.61, 0.36, 1) approximately
      const easeOut = 1 - Math.pow(1 - progress, 3);
      
      if (printContainerRef.current) {
         const targetY = printContainerRef.current.getBoundingClientRect().bottom + window.scrollY - window.innerHeight + 50; // Add 50px padding to bottom
         const maxScroll = Math.max(0, targetY);
         
         if (maxScroll > startScroll) {
           window.scrollTo(0, startScroll + (maxScroll - startScroll) * easeOut);
         }
      }
      
      if (progress < 1) {
        requestAnimationFrame(animateScroll);
      }
    };
    
    requestAnimationFrame(animateScroll);

    setTimeout(() => {
      setIsDeveloping(false);
      setIsPrinting(false);
      const photoId = Date.now().toString();
      const newPhoto: Photo = {
        id: photoId,
        dataUrl: rawDataUrl,
        polaroidUrl: polaroidDataUrl,
        timestamp
      };
      savePhoto(newPhoto);
      setCurrentPhotoId(photoId);
    }, 3500);
  }, [savePhoto]);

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
    if (!ctx) {
      setIsCapturing(false);
      return;
    }
    const width = video.videoWidth || 640;
    const height = video.videoHeight || 480;
    canvas.width = width;
    canvas.height = height;
    ctx.drawImage(video, 0, 0);

    if (width === 0 || height === 0) {
      setIsCapturing(false);
      return;
    }

    // Apply selected Polaroid filter
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    applyPolaroidFilter(imageData, selectedFilter, flashEnabled);
    ctx.putImageData(imageData, 0, 0);
    const rawDataUrl = canvas.toDataURL('image/jpeg', 0.92);
    const timestamp = new Date();

    // Generate Polaroid framed image
    const polaroidDataUrl = await generatePolaroidImage(rawDataUrl, timestamp);
    setTimeout(() => {
      startPrinting(rawDataUrl, polaroidDataUrl, timestamp);
      setIsCapturing(false);
    }, 100);
  }, [isCapturing, flashEnabled, selectedFilter, generatePolaroidImage, playShutterSound, startPrinting]);

  // Quick capture for booth mode - returns raw data URL without printing
  const captureBoothPhoto = useCallback((): string | null => {
    if (!videoRef.current || !canvasRef.current) return null;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    ctx.drawImage(video, 0, 0);
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    applyPolaroidFilter(imageData, selectedFilter, flashEnabled);
    ctx.putImageData(imageData, 0, 0);
    return canvas.toDataURL('image/jpeg', 0.92);
  }, [selectedFilter, flashEnabled]);

  const startBoothPrinting = useCallback(() => {
    setIsPrinting(true);
    
    // Extremely smooth custom auto-scroll that tracks the 2.8s animation curve
    const startTime = performance.now();
    const startScroll = window.scrollY;
    
    const animateScroll = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / 2800, 1);
      
      // Custom easing matching the CSS cubic-bezier(0.22, 0.61, 0.36, 1) approximately
      const easeOut = 1 - Math.pow(1 - progress, 3);
      
      if (printContainerRef.current) {
         // Use a taller container estimate for the strip (800px instead of 500px)
         const targetY = printContainerRef.current.getBoundingClientRect().bottom + window.scrollY - window.innerHeight + 300; 
         const maxScroll = Math.max(0, targetY);
         
         if (maxScroll > startScroll) {
           window.scrollTo(0, startScroll + (maxScroll - startScroll) * easeOut);
         }
      }
      
      if (progress < 1) {
        requestAnimationFrame(animateScroll);
      }
    };
    
    requestAnimationFrame(animateScroll);

    // After animation, reset printing state
    setTimeout(() => {
      setIsPrinting(false);
    }, 3500);
  }, []);

  // Start booth mode sequence
  const startBoothMode = useCallback(() => {
    if (!isCameraActive || isCapturing) return;
    setIsBoothMode(true);
    setBoothPhotos([]);
    setBoothPhotoIndex(0);
    setBoothComplete(false);
    setBoothTimestamp(new Date());
    boothSavedRef.current = false;
    setCapturedPhoto(null);

    let photosTaken = 0;
    const totalPhotos = 4;

    const takeNextPhoto = () => {
      // Countdown 3, 2, 1
      let count = 3;
      setBoothCountdown(count);
      const countdownInterval = setInterval(() => {
        count--;
        if (count > 0) {
          setBoothCountdown(count);
        } else {
          clearInterval(countdownInterval);
          setBoothCountdown(null);

          // Capture!
          playShutterSound();
          if (flashEnabled) {
            setShowFlash(true);
            setTimeout(() => setShowFlash(false), 200);
          }

          const rawUrl = captureBoothPhoto();
          if (rawUrl) {
            photosTaken++;
            setBoothPhotos(prev => [...prev, rawUrl]);
            setBoothPhotoIndex(photosTaken);

            if (photosTaken < totalPhotos) {
              // Take next photo after a brief pause
              setTimeout(takeNextPhoto, 1000);
            } else {
              // All 4 photos done
              setTimeout(() => {
                setBoothComplete(true);
                setIsBoothMode(false);
                setBoothCountdown(null);
                
                // Trigger the printing animation for the strip
                setTimeout(() => {
                  startBoothPrinting();
                }, 100);
              }, 500);
            }
          }
        }
      }, 1000);
    };

    // Start first countdown after a short delay
    setTimeout(takeNextPhoto, 500);
  }, [isCameraActive, isCapturing, captureBoothPhoto, playShutterSound, flashEnabled]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsCapturing(true);
    playShutterSound();
    
    const reader = new FileReader();
    reader.onload = async (event) => {
      const dataUrl = event.target?.result as string;
      if (!dataUrl) {
         setIsCapturing(false);
         return;
      }
      
      const img = new Image();
      img.onload = async () => {
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext('2d');
        if (!canvas || !ctx) {
           setIsCapturing(false);
           return;
        }
        canvas.width = img.width;
        canvas.height = img.height;
        ctx.drawImage(img, 0, 0);
        
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        applyPolaroidFilter(imageData, selectedFilter, false);
        ctx.putImageData(imageData, 0, 0);
        
        const rawDataUrl = canvas.toDataURL('image/jpeg', 0.92);
        const timestamp = new Date();
        const polaroidDataUrl = await generatePolaroidImage(rawDataUrl, timestamp);
        
        setTimeout(() => {
          startPrinting(rawDataUrl, polaroidDataUrl, timestamp);
          setIsCapturing(false);
        }, 100);
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };
  const handleCaptionChange = (caption: string) => {
    if (currentPhotoId) {
      updatePhoto(currentPhotoId, { caption });
    }
  };
  const handleFlipCamera = () => {
    setIsFlipping(true);
    setTimeout(() => {
      setFacingMode(prev => prev === 'user' ? 'environment' : 'user');
      setIsFlipping(false);
    }, 200);
  };
  if (showGallery) {
    return <PhotoGallery photos={photos} onClose={() => setShowGallery(false)} onDelete={removePhoto} onClearAll={clearAll} onUpdateCaption={(id, caption) => updatePhoto(id, { caption })} />;
  }
  return (
    <div className="relative flex flex-col items-center max-w-[400px] w-full mx-auto pb-20">
      
      {/* --- TOP: CAMERA BODY --- */}
      <div className={cn(
        "relative op-cam-body rounded-xl p-6 w-[88%] aspect-[1/1.05] flex flex-col z-10 mx-auto",
        "transition-transform duration-&lsqb;3000ms&rsqb; ease-out",
        isFlipping && "animate-camera-flip"
      )}>
        {/* Flash overlay */}
        {showFlash && <div className="absolute inset-0 bg-white rounded-xl animate-flash z-50 pointer-events-none" />}

        {/* 4 Screws in corners */}
        <div className="absolute top-3 left-3 screw-dot" />
        <div className="absolute top-3 right-3 screw-dot" />
        <div className="absolute bottom-3 left-3 screw-dot" />
        <div className="absolute bottom-3 right-3 screw-dot" />

        {/* Top Header Row */}
        <div className="flex justify-between items-start mb-6">
          <div className="op-cam-badge rounded px-3 py-1 flex items-center justify-center">
            <span className="text-xs tracking-wider">OP-CAM-01</span>
          </div>
          
          {/* Flash window */}
          <div className="w-16 h-10 bg-[#222] border-2 border-[#111] rounded shadow-inner flex items-center justify-center p-1">
             <div className="w-full h-full flash-glass flex items-center justify-center rounded-sm">
               <div className="w-10 h-3 bg-yellow-100/20 blur-[1px] rounded" />
             </div>
          </div>
        </div>

        {/* Main Interface Area */}
        <div className="flex-1 relative flex items-center justify-center">
          
          {/* Left panel - Shutter Button */}
          <div className="absolute -left-2 top-1/2 -translate-y-1/2 flex flex-col items-center justify-center z-30">
             <div className="relative">
               {/* Pulsing glow ring when guide is active */}
               {showGuide && (
                 <div className="absolute -inset-3 rounded-full bg-[#ff5500]/20 animate-ping pointer-events-none" />
               )}
               {showGuide && (
                 <div className="absolute -inset-3 rounded-full bg-[#ff5500]/15 animate-pulse pointer-events-none shadow-[0_0_20px_rgba(255,85,0,0.4)]" />
               )}
               <div className="absolute -inset-2 rounded-full border border-gray-300 shadow-sm opacity-50 pointer-events-none" />
               <ShutterButton onClick={() => { setShowGuide(false); capturePhoto(); }} disabled={isCapturing} />
             </div>
             {showGuide && (
               <span className="mt-2 font-handwritten text-[11px] text-gray-500 animate-pulse whitespace-nowrap pointer-events-none">
                 Click to Snap!
               </span>
             )}
          </div>

          {/* Central Lens System */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[55%] z-20">
            <div className="relative">
              <CameraLens videoRef={videoRef} facingMode={facingMode} isCapturing={isCapturing} isActivated={isCameraActive} onActivate={() => { setIsCameraActive(true); setShowGuide(true); }} selectedFilter={selectedFilter} />
              
              {/* Booth countdown overlay on lens */}
              {boothCountdown !== null && (
                <div className="absolute inset-0 flex items-center justify-center z-40 pointer-events-none">
                  <div className="w-20 h-20 rounded-full bg-black/60 backdrop-blur-sm flex items-center justify-center">
                    <span className="text-white font-mono text-4xl font-bold animate-bounce">
                      {boothCountdown}
                    </span>
                  </div>
                </div>
              )}

              {/* Booth photo counter */}
              {isBoothMode && boothCountdown === null && (
                <div className="absolute inset-0 flex items-center justify-center z-40 pointer-events-none">
                  <div className="w-14 h-14 rounded-full bg-[#ff5500]/80 backdrop-blur-sm flex items-center justify-center animate-ping">
                  </div>
                </div>
              )}

              {/* Booth progress indicator */}
              {(isBoothMode || boothCountdown !== null) && (
                <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-2 z-40">
                  {[0, 1, 2, 3].map(i => (
                    <div key={i} className={cn(
                      "w-2.5 h-2.5 rounded-full transition-all duration-300",
                      i < boothPhotoIndex ? "bg-[#ff5500] scale-100" : "bg-gray-300 scale-75"
                    )} />
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right panel features (action buttons) */}
          <div className="absolute -right-2 top-1/2 -translate-y-1/2 flex flex-col items-center justify-center gap-5 z-30">
             {/* Upload Photo */}
             <div className="flex flex-col items-center gap-1">
               <button 
                 onClick={() => fileInputRef.current?.click()} 
                 disabled={isCapturing}
                 className="w-10 h-10 rounded-full bg-white/40 border border-black/10 flex items-center justify-center transition-all duration-200 text-gray-700 hover:text-black hover:bg-white/60 hover:scale-105 shadow-sm"
               >
                 <Upload className="w-4 h-4" />
               </button>
               <span className="text-[8px] font-mono text-gray-400 tracking-wider uppercase">Upload</span>
             </div>
             <input type="file" ref={fileInputRef} accept="image/*" className="hidden" onChange={handleFileUpload} />

             {/* Effect Toggle - cycles through filters with unique icons */}
             <div className="flex flex-col items-center gap-1">
               <button 
                 onClick={() => {
                   const filters: FilterType[] = ['none', 'bw', 'vintage', 'faded', 'highcontrast'];
                   const currentIdx = filters.indexOf(selectedFilter);
                   setSelectedFilter(filters[(currentIdx + 1) % filters.length]);
                 }} 
                 className={cn(
                   "w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200 hover:scale-105 shadow-sm border",
                   selectedFilter !== 'none' 
                     ? "bg-[#ff5500] text-white border-[#ff5500]" 
                     : "bg-white/40 text-gray-700 border-black/10 hover:text-black hover:bg-white/60"
                 )}
               >
                 {/* Different icon per filter */}
                 {selectedFilter === 'none' && (
                   <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                     <circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="4"/><line x1="21.17" y1="8" x2="12" y2="8"/><line x1="3.95" y1="6.06" x2="8.54" y2="14"/><line x1="10.88" y1="21.94" x2="15.46" y2="14"/>
                   </svg>
                 )}
                 {selectedFilter === 'bw' && (
                   <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                     <circle cx="12" cy="12" r="10"/><path d="M12 2a10 10 0 0 0 0 20z"/>
                   </svg>
                 )}
                 {selectedFilter === 'vintage' && (
                   <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                     <rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18"/><line x1="7" y1="2" x2="7" y2="22"/><line x1="17" y1="2" x2="17" y2="22"/><line x1="2" y1="12" x2="22" y2="12"/><line x1="2" y1="7" x2="7" y2="7"/><line x1="2" y1="17" x2="7" y2="17"/><line x1="17" y1="17" x2="22" y2="17"/><line x1="17" y1="7" x2="22" y2="7"/>
                   </svg>
                 )}
                 {selectedFilter === 'faded' && (
                   <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                     <circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
                   </svg>
                 )}
                 {selectedFilter === 'highcontrast' && (
                   <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                     <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
                   </svg>
                 )}
               </button>
               <span className="text-[8px] font-mono text-gray-400 tracking-wider uppercase">
                 {selectedFilter === 'none' ? 'Filter' : selectedFilter === 'highcontrast' ? 'Bold' : selectedFilter === 'bw' ? 'B&W' : selectedFilter.charAt(0).toUpperCase() + selectedFilter.slice(1)}
               </span>
             </div>

             {/* Gallery */}
             <div className="flex flex-col items-center gap-1">
               <button 
                 onClick={() => setShowGallery(true)} 
                 className="w-10 h-10 rounded-full bg-white/40 border border-black/10 flex items-center justify-center transition-all duration-200 text-gray-700 hover:text-black hover:bg-white/60 hover:scale-105 shadow-sm relative"
               >
                 <Images className="w-4 h-4" />
                 {photos.length > 0 && (
                   <span className="absolute -top-1 -right-1 bg-[#ff5500] text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center shadow-sm">
                     {photos.length}
                   </span>
                 )}
               </button>
               <span className="text-[8px] font-mono text-gray-400 tracking-wider uppercase">Gallery</span>
             </div>

             {/* Photo Booth */}
             <div className="flex flex-col items-center gap-1">
               <button 
                 onClick={startBoothMode}
                 disabled={isCapturing || isBoothMode || !isCameraActive}
                 className={cn(
                   "w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200 hover:scale-105 shadow-sm border",
                   isBoothMode
                     ? "bg-[#ff5500] text-white border-[#ff5500] animate-pulse"
                     : "bg-white/40 text-gray-700 border-black/10 hover:text-black hover:bg-white/60"
                 )}
               >
                 <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                   <rect x="2" y="3" width="20" height="18" rx="2"/>
                   <line x1="2" y1="9" x2="22" y2="9"/>
                   <line x1="2" y1="15" x2="22" y2="15"/>
                   <line x1="12" y1="3" x2="12" y2="21"/>
                 </svg>
               </button>
               <span className="text-[8px] font-mono text-gray-400 tracking-wider uppercase">Booth</span>
             </div>
          </div>

        </div>
      </div>

      {/* --- BOTTOM: PRINTER BASE --- */}
      <div className="relative w-[115%] -mt-1 z-20 flex flex-col items-center">
        {/* 3D Angled slope connecting body to base */}
        <div className="op-cam-printer-angle shadow-lg" />
        
        {/* Main Base Block */}
        <div className="op-cam-printer-base w-full p-6 pt-10 pb-6 rounded-b-2xl flex flex-col items-center shadow-xl">
           
           <div className="text-[#6b7280] font-mono text-xs sm:text-[13px] tracking-[0.2em] font-bold mb-8">
             TE-SYSTEM-01 / FIELD RECORDER
           </div>

           {/* Ejection Slot Area */}
           <div className="w-[85%] relative flex justify-center mt-2">
             <div className="absolute top-0 w-1/3 h-1 bg-[#ff5500] rounded-sm z-10" />
             <div className="w-full h-3.5 bg-[#111] rounded-full border-b border-[#444] shadow-inner" />
           </div>

        </div>
      </div>

      {/* Captured Photo - emerges smoothly from beneath Printer Base */}
      {capturedPhoto && (
        <div ref={printContainerRef} className="absolute top-full left-1/2 -translate-x-1/2 -mt-10 z-10 w-[80%]" style={{ height: isPrinting ? '500px' : 'auto' }}>
          <div className="overflow-hidden w-full h-full flex justify-center pb-8 pt-4">
            <div className={cn("w-full transition-transform duration-1000 flex justify-center", isPrinting ? "animate-polaroid-emerge" : "rotate-[-1deg] translate-y-0")}>
              <PolaroidPhoto imageUrl={capturedPhoto.raw} polaroidUrl={capturedPhoto.polaroid} isDeveloping={isDeveloping} timestamp={capturedPhoto.timestamp} onCaptionChange={handleCaptionChange} onGenerateClean={() => generatePolaroidImage(capturedPhoto.raw, capturedPhoto.timestamp, false)} />
            </div>
          </div>
        </div>
      )}



      {/* Booth Strip Output - emerges when all 4 photos are taken */}
      {boothComplete && boothPhotos.length === 4 && (
        <div ref={printContainerRef} className="absolute top-full left-1/2 -translate-x-1/2 -mt-10 z-10 w-[90%]" style={{ height: isPrinting ? '800px' : 'auto' }}>
          <div className="overflow-hidden w-full h-full flex justify-center pb-8 pt-4">
            <div className={cn("w-full transition-transform duration-1000 flex justify-center", isPrinting ? "animate-polaroid-emerge" : "rotate-[-1deg] translate-y-0")}>
              <PhotoStrip
                photos={boothPhotos}
                timestamp={boothTimestamp}
                onClose={() => { setBoothComplete(false); setBoothPhotos([]); }}
                onStripGenerated={handleBoothStripGenerated}
              />
            </div>
          </div>
        </div>
      )}

      {/* Hidden canvases for capture */}
      <canvas ref={canvasRef} className="hidden" />
      <canvas ref={polaroidCanvasRef} className="hidden" />
    </div>
  );
}
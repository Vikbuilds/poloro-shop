import { useState, useRef, useCallback, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { Share2 } from 'lucide-react';
import { downloadImageAsJpeg, getDownloadSafeUrl } from '@/utils/download';

interface PhotoStripProps {
  photos: string[]; // array of 4 raw image data URLs
  timestamp: Date;
  onClose: () => void;
  onStripGenerated?: (dataUrl: string) => void;
}

export function PhotoStrip({ photos, timestamp, onClose, onStripGenerated }: PhotoStripProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [withTimestamp, setWithTimestamp] = useState(true);
  const [safeDownloadUrl, setSafeDownloadUrl] = useState<string>('');
  const formattedDate = format(timestamp, "MMM dd, yyyy");

  const generateStripImage = useCallback((includeTimestamp: boolean): Promise<string> => {
    return new Promise(resolve => {
      const canvas = canvasRef.current;
      if (!canvas) return resolve('');

      // Photo strip dimensions (classic 2"x6" ratio)
      const stripWidth = 400;
      const padding = 20;
      const photoSize = stripWidth - padding * 2;
      const gap = 12;
      const headerHeight = 40;
      const footerHeight = includeTimestamp ? 50 : 20;
      const stripHeight = headerHeight + (photoSize * 0.75 + gap) * 4 - gap + footerHeight + padding;

      canvas.width = stripWidth;
      canvas.height = stripHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) return resolve('');

      // White background
      ctx.fillStyle = '#FEFEFA';
      ctx.fillRect(0, 0, stripWidth, stripHeight);

      // Subtle border
      ctx.strokeStyle = '#e5e5e5';
      ctx.lineWidth = 1;
      ctx.strokeRect(0.5, 0.5, stripWidth - 1, stripHeight - 1);

      // Header - "POLORO BOOTH"
      ctx.font = 'bold 14px monospace';
      ctx.fillStyle = '#ff5500';
      ctx.textAlign = 'center';
      ctx.fillText('POLORO BOOTH', stripWidth / 2, headerHeight - 12);

      // Load all images cleanly
      const loadPromises = photos.map(photoUrl => {
        return new Promise<HTMLImageElement | null>(res => {
          const img = new Image();
          img.onload = () => res(img);
          img.onerror = () => res(null);
          img.src = photoUrl;
        });
      });

      Promise.all(loadPromises).then(images => {
        images.forEach((loadedImg, i) => {
          const y = headerHeight + i * (photoSize * 0.75 + gap);
          const photoHeight = photoSize * 0.75;

          if (!loadedImg) {
            // Placeholder rectangle if an image failed
            ctx.fillStyle = '#e2e8f0';
            ctx.fillRect(padding, y, photoSize, photoHeight);
            return;
          }

          // Draw photo with cover behavior
          const imgAspect = loadedImg.width / loadedImg.height;
          const frameAspect = photoSize / photoHeight;
          let drawWidth, drawHeight, drawX, drawY;

          if (imgAspect > frameAspect) {
            drawHeight = photoHeight;
            drawWidth = photoHeight * imgAspect;
            drawX = padding - (drawWidth - photoSize) / 2;
            drawY = y;
          } else {
            drawWidth = photoSize;
            drawHeight = photoSize / imgAspect;
            drawX = padding;
            drawY = y - (drawHeight - photoHeight) / 2;
          }

          ctx.save();
          ctx.beginPath();
          ctx.rect(padding, y, photoSize, photoHeight);
          ctx.clip();
          ctx.drawImage(loadedImg, drawX, drawY, drawWidth, drawHeight);
          ctx.restore();
        });

        if (includeTimestamp) {
          // Timestamp
          ctx.font = '16px Caveat, cursive';
          ctx.fillStyle = '#2a2a2a';
          ctx.textAlign = 'left';
          ctx.fillText(formattedDate, padding + 4, stripHeight - footerHeight + 28);

          // Watermark
          ctx.font = 'italic 13px Caveat, cursive';
          ctx.fillStyle = 'rgba(60, 50, 40, 0.4)';
          ctx.textAlign = 'right';
          ctx.fillText('Shot on poloro', stripWidth - padding - 4, stripHeight - footerHeight + 28);
        }

        resolve(canvas.toDataURL('image/jpeg', 0.95));
      }).catch(() => {
        resolve(canvas.toDataURL('image/jpeg', 0.95));
      });
    });
  }, [photos, formattedDate]);

  useEffect(() => {
    generateStripImage(true).then(url => {
      if (url) {
        setSafeDownloadUrl(getDownloadSafeUrl(url));
        onStripGenerated?.(url);
      }
    });
  // We only want this to fire once when the strip first mounts (photos are fixed)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleShare = async () => {
    try {
      const url = await generateStripImage(withTimestamp);
      if (!url) return;
      const response = await fetch(url);
      const blob = await response.blob();
      const file = new File([blob], `poloro-booth-${Date.now()}.jpg`, { type: 'image/jpeg' });
      if (navigator.share && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: 'Photo Booth Strip' });
      } else {
        await navigator.clipboard.writeText('Photo booth strip created!');
        alert('Image ready!');
      }
    } catch (error) {
      console.log('Share failed:', error);
    }
  };

  return (
    <div className="flex flex-col items-center gap-4 w-full animate-fade-in-up">
      {/* Photo Strip Preview */}
      <div className="bg-[#FEFEFA] rounded-sm p-3 shadow-polaroid w-[260px]" style={{ transform: 'rotate(-0.8deg)' }}>
        {/* Header */}
        <div className="text-center mb-2">
          <span className="font-mono text-[10px] font-bold text-[#ff5500] tracking-[0.3em]">POLORO BOOTH</span>
        </div>

        {/* 4 Photos grid */}
        <div className="flex flex-col gap-1.5">
          {photos.map((photo, i) => (
            <div key={i} className="relative aspect-[4/3] overflow-hidden bg-slate-200 rounded-[2px]">
              <img src={photo} alt={`Booth photo ${i + 1}`} className="w-full h-full object-cover" />
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between mt-2 px-1">
          <span className="font-handwritten text-[10px] text-gray-500">{formattedDate}</span>
          <span className="font-handwritten text-[8px] text-gray-400 italic">Shot on poloro</span>
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex flex-col items-center gap-3">
        <div className="flex items-center gap-3">
          {/* Timestamp toggle */}
          <button
            onClick={() => setWithTimestamp(!withTimestamp)}
            className={cn(
              "flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-mono tracking-wider transition-all duration-200",
              withTimestamp
                ? "bg-black/5 text-gray-500 border border-black/10"
                : "bg-[#ff5500]/10 text-[#ff5500] border border-[#ff5500]/20"
            )}
          >
            <div className={cn(
              "w-6 h-3.5 rounded-full transition-colors duration-200 relative",
              withTimestamp ? "bg-[#ff5500]" : "bg-gray-300"
            )}>
              <div className={cn(
                "w-2.5 h-2.5 rounded-full bg-white shadow-sm absolute top-0.5 transition-transform duration-200",
                withTimestamp ? "translate-x-3" : "translate-x-0.5"
              )} />
            </div>
            {withTimestamp ? 'WITH TIMESTAMP' : 'NO TIMESTAMP'}
          </button>

          <button onClick={onClose} className="px-3 py-1 text-[10px] bg-red-500 hover:bg-red-600 text-white font-bold font-mono tracking-wider transition-all duration-200 rounded-full shadow-sm hover:scale-105 active:scale-95">
            CLOSE
          </button>
        </div>

        <div className="flex items-center gap-3">
          <button onClick={() => downloadImageAsJpeg(safeDownloadUrl, `poloro-booth-${Date.now()}.jpg`)} className={cn(
            "px-6 py-2.5 rounded-full flex items-center justify-center gap-2",
            "bg-white/40 backdrop-blur-md border border-white/50 shadow-xl text-black",
            "font-medium text-sm transition-all duration-300",
            "hover:bg-white/50 hover:border-white/60 hover:-translate-y-0.5"
          )}>
            Download
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
          </button>

          <button onClick={handleShare} className={cn(
            "px-6 py-2.5 rounded-full flex items-center gap-2",
            "bg-white/40 backdrop-blur-md border border-white/50 shadow-xl text-black",
            "font-medium text-sm transition-all duration-300",
            "hover:bg-white/50 hover:border-white/60 hover:-translate-y-0.5"
          )}>
            Share
            <Share2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Hidden canvas for strip generation */}
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
}

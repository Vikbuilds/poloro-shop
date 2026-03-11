import { useState, useRef, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { Pencil, Share2 } from 'lucide-react';
import { downloadImageAsJpeg, getDownloadSafeUrl } from '@/utils/download';

interface PolaroidPhotoProps {
  imageUrl: string;
  polaroidUrl: string;
  isDeveloping: boolean;
  timestamp: Date;
  onCaptionChange?: (caption: string) => void;
  onGenerateClean?: () => Promise<string>;
}

export function PolaroidPhoto({
  imageUrl,
  polaroidUrl,
  isDeveloping,
  timestamp,
  onCaptionChange,
  onGenerateClean
}: PolaroidPhotoProps) {
  const [caption, setCaption] = useState('');
  const [isEditingCaption, setIsEditingCaption] = useState(false);
  const [withTimestamp, setWithTimestamp] = useState(true);
  const captionInputRef = useRef<HTMLInputElement>(null);
  const formattedDate = format(timestamp, "MMM dd, yyyy • hh:mm a");

  useEffect(() => {
    if (isEditingCaption && captionInputRef.current) {
      captionInputRef.current.focus();
    }
  }, [isEditingCaption]);

  const handleCaptionSubmit = () => {
    setIsEditingCaption(false);
    onCaptionChange?.(caption);
  };

  const [safeDownloadUrl, setSafeDownloadUrl] = useState<string>(getDownloadSafeUrl(polaroidUrl));

  useEffect(() => {
    if (withTimestamp) {
      setSafeDownloadUrl(getDownloadSafeUrl(polaroidUrl));
    } else if (onGenerateClean) {
      onGenerateClean().then(url => setSafeDownloadUrl(getDownloadSafeUrl(url || polaroidUrl)));
    }
  }, [withTimestamp, polaroidUrl, onGenerateClean]);

  const handleShare = async () => {
    try {
      let url = polaroidUrl;
      if (!withTimestamp && onGenerateClean) {
        url = await onGenerateClean();
      }
      const response = await fetch(url);
      const blob = await response.blob();
      const file = new File([blob], `poloro-${Date.now()}.jpg`, { type: 'image/jpeg' });
      if (navigator.share && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: 'My Polaroid Photo',
          text: caption || 'Check out my Polaroid photo!'
        });
      } else if (navigator.share) {
        await navigator.share({
          title: 'My Polaroid Photo',
          text: caption || 'Check out my Polaroid photo!',
          url
        });
      } else {
        await navigator.clipboard.writeText(url);
        alert('Image URL copied to clipboard!');
      }
    } catch (error) {
      console.log('Share cancelled or failed:', error);
    }
  };

  return <div className="flex flex-col items-center gap-4">
      {/* Polaroid Frame */}
      <div className={cn("polaroid-texture rounded-sm p-4 pb-12", "w-[240px] sm:w-[260px] md:w-[280px]", "shadow-polaroid hover:shadow-polaroid-hover", "transition-shadow duration-300")} style={{
      transform: 'rotate(-1.2deg)'
    }}>
        {/* Photo container */}
        <div className="relative aspect-[4/3] overflow-hidden bg-slate-200">
          <img src={imageUrl} alt="Captured polaroid" className={cn("w-full h-full object-cover", isDeveloping && "animate-photo-develop")} />
          {isDeveloping && <div className="absolute inset-0 grain-overlay animate-grain-appear pointer-events-none" />}
          {isDeveloping && <div className="absolute inset-0 bg-polaroid pointer-events-none" style={{
          animation: 'photo-develop 3000ms cubic-bezier(0.4, 0, 0.2, 1) reverse forwards'
        }} />}
        </div>

        {/* Caption & Timestamp Area */}
        <div className="absolute bottom-2 left-4 right-4">
          {/* Editable Caption */}
          <div className={cn("mb-1", isDeveloping && "opacity-0", !isDeveloping && "animate-fade-in-up")} style={{
          animationDelay: isDeveloping ? '0ms' : '150ms'
        }}>
            {isEditingCaption ? <input ref={captionInputRef} type="text" value={caption} onChange={e => setCaption(e.target.value)} onBlur={handleCaptionSubmit} onKeyDown={e => e.key === 'Enter' && handleCaptionSubmit()} placeholder="Write a caption..." maxLength={40} className="w-full bg-transparent border-none outline-none font-handwritten text-base text-foreground/80 placeholder:text-muted-foreground/50" /> : <div onClick={() => !isDeveloping && setIsEditingCaption(true)} className="flex items-center gap-1 cursor-pointer group min-h-[24px]">
                {caption ? <span className="font-handwritten text-base text-foreground/80">{caption}</span> : <span className="font-handwritten text-sm text-muted-foreground/50 group-hover:text-muted-foreground/70 flex items-center gap-1">
                    <Pencil className="w-3 h-3" />
                    Add caption...
                  </span>}
              </div>}
          </div>

          {/* Timestamp & Watermark */}
          <div className="flex items-center justify-between">
            <p className={cn("font-handwritten text-xs text-timestamp/70 tracking-wide", isDeveloping && "opacity-0", !isDeveloping && "animate-fade-in-up")} style={{
            animationDelay: isDeveloping ? '0ms' : '200ms'
          }}>
              {formattedDate}
            </p>
            <p className={cn("font-handwritten text-[10px] text-timestamp/60 italic", isDeveloping && "opacity-0", !isDeveloping && "animate-fade-in-up")} style={{
            animationDelay: isDeveloping ? '0ms' : '250ms'
          }}>Shot on poloro</p>
          </div>
        </div>
      </div>

      {/* Action buttons + timestamp toggle */}
      {!isDeveloping && <div className="flex flex-col items-center gap-3 animate-fade-in-up" style={{ animationDelay: '300ms' }}>
        
        {/* Timestamp toggle - small inline pill */}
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

        {/* Download & Share buttons */}
        <div className="flex items-center gap-3">
          <button onClick={() => downloadImageAsJpeg(safeDownloadUrl, `poloro-${Date.now()}.jpg`)} className={cn(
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
      </div>}
    </div>;
}
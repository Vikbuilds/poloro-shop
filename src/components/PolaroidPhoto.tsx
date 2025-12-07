import { useState, useRef, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { DownloadMenu } from './DownloadMenu';
import { Pencil, Share2 } from 'lucide-react';

interface PolaroidPhotoProps {
  imageUrl: string;
  polaroidUrl: string;
  isDeveloping: boolean;
  timestamp: Date;
  onRetake: () => void;
  onCaptionChange?: (caption: string) => void;
}

export function PolaroidPhoto({
  imageUrl,
  polaroidUrl,
  isDeveloping,
  timestamp,
  onRetake,
  onCaptionChange,
}: PolaroidPhotoProps) {
  const [showDownloadMenu, setShowDownloadMenu] = useState(false);
  const [caption, setCaption] = useState('');
  const [isEditingCaption, setIsEditingCaption] = useState(false);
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

  return (
    <div className="flex flex-col items-center gap-5">
      {/* Polaroid Frame */}
      <div
        className={cn(
          "polaroid-texture rounded-sm p-4 pb-12",
          "w-[240px] sm:w-[260px] md:w-[280px]",
          "shadow-polaroid hover:shadow-polaroid-hover",
          "transition-shadow duration-300"
        )}
        style={{
          transform: 'rotate(-1.2deg)',
        }}
      >
        {/* Photo container */}
        <div className="relative aspect-[4/3] overflow-hidden bg-slate-200">
          {/* Photo image */}
          <img
            src={imageUrl}
            alt="Captured polaroid"
            className={cn(
              "w-full h-full object-cover",
              isDeveloping && "animate-photo-develop"
            )}
          />
          
          {/* Grain overlay during development */}
          {isDeveloping && (
            <div className="absolute inset-0 grain-overlay animate-grain-appear pointer-events-none" />
          )}

          {/* Development white overlay */}
          {isDeveloping && (
            <div 
              className="absolute inset-0 bg-polaroid pointer-events-none"
              style={{
                animation: 'photo-develop 3000ms cubic-bezier(0.4, 0, 0.2, 1) reverse forwards',
              }}
            />
          )}
        </div>

        {/* Caption & Timestamp Area */}
        <div className="absolute bottom-2 left-4 right-4">
          {/* Editable Caption */}
          <div 
            className={cn(
              "mb-1",
              isDeveloping && "opacity-0",
              !isDeveloping && "animate-fade-in-up"
            )}
            style={{ animationDelay: isDeveloping ? '0ms' : '150ms' }}
          >
            {isEditingCaption ? (
              <input
                ref={captionInputRef}
                type="text"
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                onBlur={handleCaptionSubmit}
                onKeyDown={(e) => e.key === 'Enter' && handleCaptionSubmit()}
                placeholder="Write a caption..."
                maxLength={40}
                className="w-full bg-transparent border-none outline-none font-handwritten text-base text-foreground/80 placeholder:text-muted-foreground/50"
              />
            ) : (
              <div 
                onClick={() => !isDeveloping && setIsEditingCaption(true)}
                className="flex items-center gap-1 cursor-pointer group min-h-[24px]"
              >
                {caption ? (
                  <span className="font-handwritten text-base text-foreground/80">{caption}</span>
                ) : (
                  <span className="font-handwritten text-sm text-muted-foreground/50 group-hover:text-muted-foreground/70 flex items-center gap-1">
                    <Pencil className="w-3 h-3" />
                    Add caption...
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Timestamp & Watermark */}
          <div className="flex items-center justify-between">
            <p 
              className={cn(
                "font-handwritten text-xs text-timestamp/70 tracking-wide",
                isDeveloping && "opacity-0",
                !isDeveloping && "animate-fade-in-up"
              )}
              style={{ animationDelay: isDeveloping ? '0ms' : '200ms' }}
            >
              {formattedDate}
            </p>
            <p 
              className={cn(
                "font-handwritten text-[10px] text-timestamp/50 italic",
                isDeveloping && "opacity-0",
                !isDeveloping && "animate-fade-in-up"
              )}
              style={{ animationDelay: isDeveloping ? '0ms' : '250ms' }}
            >
              Shot on poloro
            </p>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      {!isDeveloping && (
        <div 
          className="flex items-center gap-3 animate-fade-in-up"
          style={{ animationDelay: '300ms' }}
        >
          <button
            onClick={onRetake}
            className={cn(
              "px-6 py-2.5 rounded-full",
              "bg-primary text-primary-foreground",
              "font-medium text-sm",
              "transition-all duration-200",
              "hover:bg-primary/90 hover:scale-105",
              "focus:outline-none focus:ring-2 focus:ring-primary/50"
            )}
          >
            Retake
          </button>
          
          <button
            onClick={() => setShowDownloadMenu(true)}
            className={cn(
              "px-6 py-2.5 rounded-full",
              "bg-transparent border-2 border-primary text-primary",
              "font-medium text-sm",
              "transition-all duration-200",
              "hover:bg-primary/5 hover:scale-105",
              "focus:outline-none focus:ring-2 focus:ring-primary/50",
              "flex items-center gap-2"
            )}
          >
            Download
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
          </button>

          <button
            onClick={async () => {
              try {
                const response = await fetch(polaroidUrl);
                const blob = await response.blob();
                const file = new File([blob], `polaroid-${Date.now()}.jpg`, { type: 'image/jpeg' });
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
                    url: polaroidUrl
                  });
                } else {
                  await navigator.clipboard.writeText(polaroidUrl);
                  alert('Image URL copied to clipboard!');
                }
              } catch (error) {
                console.log('Share cancelled or failed:', error);
              }
            }}
            className={cn(
              "px-6 py-2.5 rounded-full",
              "bg-transparent border-2 border-primary text-primary",
              "font-medium text-sm",
              "transition-all duration-200",
              "hover:bg-primary/5 hover:scale-105",
              "focus:outline-none focus:ring-2 focus:ring-primary/50",
              "flex items-center gap-2"
            )}
          >
            Share
            <Share2 className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Download Menu Modal */}
      {showDownloadMenu && (
        <DownloadMenu 
          polaroidUrl={polaroidUrl}
          caption={caption}
          onClose={() => setShowDownloadMenu(false)} 
        />
      )}
    </div>
  );
}

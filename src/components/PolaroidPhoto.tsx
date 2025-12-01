import { useState } from 'react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { DownloadMenu } from './DownloadMenu';

interface PolaroidPhotoProps {
  imageUrl: string;
  polaroidUrl: string;
  isDeveloping: boolean;
  timestamp: Date;
  onRetake: () => void;
}

export function PolaroidPhoto({
  imageUrl,
  polaroidUrl,
  isDeveloping,
  timestamp,
  onRetake,
}: PolaroidPhotoProps) {
  const [showDownloadMenu, setShowDownloadMenu] = useState(false);
  const formattedDate = format(timestamp, "MMM dd, yyyy • hh:mm a");

  return (
    <div className="flex flex-col items-center gap-5 animate-paper-eject">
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

        {/* Timestamp */}
        <div className="absolute bottom-3 left-4 right-4">
          <p 
            className={cn(
              "font-handwritten text-sm text-timestamp tracking-wide",
              isDeveloping && "opacity-0",
              !isDeveloping && "animate-fade-in-up"
            )}
            style={{
              animationDelay: isDeveloping ? '0ms' : '200ms',
            }}
          >
            {formattedDate}
          </p>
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
        </div>
      )}

      {/* Download Menu Modal */}
      {showDownloadMenu && (
        <DownloadMenu 
          polaroidUrl={polaroidUrl} 
          onClose={() => setShowDownloadMenu(false)} 
        />
      )}
    </div>
  );
}

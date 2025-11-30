import { cn } from '@/lib/utils';
import { format } from 'date-fns';

interface PolaroidPhotoProps {
  imageUrl: string;
  isDeveloping: boolean;
  timestamp: Date;
  onRetake: () => void;
  onDownload: () => void;
}

export function PolaroidPhoto({
  imageUrl,
  isDeveloping,
  timestamp,
  onRetake,
  onDownload,
}: PolaroidPhotoProps) {
  const formattedDate = format(timestamp, "MMM dd, yyyy • hh:mm a");

  return (
    <div className="flex flex-col items-center gap-5 animate-paper-eject">
      {/* Polaroid Frame - Classic ratio with larger bottom border */}
      <div
        className={cn(
          "polaroid-texture rounded-sm",
          "w-[220px] sm:w-[240px] md:w-[260px]",
          "shadow-polaroid hover:shadow-polaroid-hover",
          "transition-shadow duration-300"
        )}
        style={{
          transform: 'rotate(-1.2deg)',
          padding: '12px 12px 48px 12px',
        }}
      >
        {/* Photo container - Portrait aspect ratio like real Polaroid */}
        <div className="relative aspect-[3/4] overflow-hidden bg-slate-200">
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

        {/* Timestamp in the white border area */}
        <div className="mt-3">
          <p 
            className={cn(
              "font-handwritten text-sm text-timestamp tracking-wide text-center",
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
            onClick={onDownload}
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
    </div>
  );
}

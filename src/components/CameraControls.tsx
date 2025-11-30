import { cn } from '@/lib/utils';

interface CameraControlsProps {
  flashEnabled: boolean;
  onFlashToggle: () => void;
  onFlipCamera: () => void;
  onOpenGallery: () => void;
  galleryCount: number;
}

export function CameraControls({
  flashEnabled,
  onFlashToggle,
  onFlipCamera,
  onOpenGallery,
  galleryCount,
}: CameraControlsProps) {
  return (
    <div className="flex items-center gap-3">
      {/* Flash Toggle */}
      <button
        onClick={onFlashToggle}
        className={cn(
          "w-10 h-10 rounded-full bg-camera-body-light shadow-camera-inner",
          "flex items-center justify-center",
          "transition-all duration-200",
          "hover:bg-camera-body hover:scale-105",
          "focus:outline-none focus:ring-2 focus:ring-accent/30",
          flashEnabled && "ring-2 ring-yellow-400/50"
        )}
        aria-label={flashEnabled ? "Disable flash" : "Enable flash"}
      >
        <svg
          className={cn(
            "w-5 h-5 transition-colors",
            flashEnabled ? "text-yellow-400" : "text-muted-foreground"
          )}
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" />
        </svg>
      </button>

      {/* Flip Camera */}
      <button
        onClick={onFlipCamera}
        className={cn(
          "w-10 h-10 rounded-full bg-camera-body-light shadow-camera-inner",
          "flex items-center justify-center",
          "transition-all duration-200",
          "hover:bg-camera-body hover:scale-105",
          "focus:outline-none focus:ring-2 focus:ring-accent/30"
        )}
        aria-label="Flip camera"
      >
        <svg
          className="w-5 h-5 text-muted-foreground"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
          />
        </svg>
      </button>

      {/* Gallery */}
      <button
        onClick={onOpenGallery}
        className={cn(
          "relative w-10 h-10 rounded-full bg-camera-body-light shadow-camera-inner",
          "flex items-center justify-center",
          "transition-all duration-200",
          "hover:bg-camera-body hover:scale-105",
          "focus:outline-none focus:ring-2 focus:ring-accent/30"
        )}
        aria-label="Open gallery"
      >
        <svg
          className="w-5 h-5 text-muted-foreground"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
          />
        </svg>
        
        {/* Gallery count badge */}
        {galleryCount > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-accent text-accent-foreground text-[10px] font-bold rounded-full flex items-center justify-center">
            {galleryCount > 99 ? '99+' : galleryCount}
          </span>
        )}
      </button>
    </div>
  );
}

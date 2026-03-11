import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Download, X } from 'lucide-react';

interface SizePreset {
  label: string;
  width: number;
  height: number;
}

const SIZE_PRESETS: SizePreset[] = [{
  label: 'Small',
  width: 600,
  height: 750
}, {
  label: 'Medium',
  width: 1200,
  height: 1500
}, {
  label: 'Large',
  width: 1800,
  height: 2250
}];

interface DownloadMenuProps {
  polaroidUrl: string;
  rawImageUrl?: string;
  caption?: string;
  onClose: () => void;
  onGenerateClean?: () => Promise<string>;
}

export function DownloadMenu({
  polaroidUrl,
  caption,
  onClose,
  onGenerateClean
}: DownloadMenuProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [withTimestamp, setWithTimestamp] = useState(true);

  const generateResizedImage = (sourceUrl: string, width: number, height: number): Promise<string> => {
    return new Promise(resolve => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return resolve(sourceUrl);
        ctx.drawImage(img, 0, 0, width, height);

        // Draw caption if present
        if (caption && caption.trim()) {
          const fontSize = Math.round(width * 0.035);
          ctx.font = `${fontSize}px 'Caveat', cursive`;
          ctx.fillStyle = 'rgba(60, 50, 40, 0.85)';
          ctx.textAlign = 'left';
          const bottomMargin = height * 0.15;
          const xPos = width * 0.06;
          const yPos = height - bottomMargin * 0.55;
          ctx.fillText(caption, xPos, yPos, width * 0.7);
        }

        resolve(canvas.toDataURL('image/jpeg', 0.95));
      };
      img.src = sourceUrl;
    });
  };

  const handleDownload = async (width: number, height: number, label: string) => {
    setIsProcessing(true);
    
    let sourceUrl = polaroidUrl;
    
    // If user wants without timestamp, generate a clean version
    if (!withTimestamp && onGenerateClean) {
      sourceUrl = await onGenerateClean();
    }
    
    const resizedUrl = await generateResizedImage(sourceUrl, width, height);
    const link = document.createElement('a');
    link.href = resizedUrl;
    const suffix = withTimestamp ? '' : '-clean';
    link.download = `polaroid-${label.toLowerCase()}${suffix}-${width}x${height}-${Date.now()}.jpg`;
    link.click();
    setIsProcessing(false);
  };

  return <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-card rounded-2xl shadow-polaroid max-w-sm w-full p-6 animate-fade-in-up">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-card-foreground">Download</h3>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-muted transition-colors">
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>

        {/* Timestamp Toggle */}
        <div className="flex items-center justify-between mb-5 p-3 rounded-xl bg-secondary/50">
          <div>
            <p className="text-sm font-medium text-secondary-foreground">Include Timestamp</p>
            <p className="text-xs text-muted-foreground">Date, time & "Shot on poloro"</p>
          </div>
          <button
            onClick={() => setWithTimestamp(!withTimestamp)}
            className={cn(
              "w-11 h-6 rounded-full transition-colors duration-200 relative",
              withTimestamp ? "bg-[#ff5500]" : "bg-gray-300"
            )}
          >
            <div className={cn(
              "w-5 h-5 rounded-full bg-white shadow-sm absolute top-0.5 transition-transform duration-200",
              withTimestamp ? "translate-x-[22px]" : "translate-x-0.5"
            )} />
          </button>
        </div>

        {/* Size Presets */}
        <div className="space-y-3 mb-4">
          <p className="text-sm text-muted-foreground font-medium">Choose Size</p>
          {SIZE_PRESETS.map(preset => <button key={preset.label} onClick={() => handleDownload(preset.width, preset.height, preset.label)} disabled={isProcessing} className={cn("w-full flex items-center justify-between p-3 rounded-xl", "bg-secondary hover:bg-secondary/80 transition-colors", "disabled:opacity-50 disabled:cursor-not-allowed")}>
              <div className="flex items-center gap-3">
                <Download className="w-4 h-4 text-muted-foreground" />
                <span className="font-medium text-secondary-foreground">{preset.label}</span>
              </div>
              <span className="text-sm text-muted-foreground">
                {preset.width} × {preset.height}
              </span>
            </button>)}
        </div>
      </div>
    </div>;
}
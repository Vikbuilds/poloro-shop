import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Download, Share2, X } from 'lucide-react';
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
  caption?: string;
  onClose: () => void;
}
export function DownloadMenu({
  polaroidUrl,
  caption,
  onClose
}: DownloadMenuProps) {
  const [customWidth, setCustomWidth] = useState(1200);
  const [customHeight, setCustomHeight] = useState(1500);
  const [isProcessing, setIsProcessing] = useState(false);
  const generateResizedImage = (width: number, height: number): Promise<string> => {
    return new Promise(resolve => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return resolve(polaroidUrl);
        ctx.drawImage(img, 0, 0, width, height);

        // Draw caption if present
        if (caption && caption.trim()) {
          const fontSize = Math.round(width * 0.035); // Responsive font size
          ctx.font = `${fontSize}px 'Caveat', cursive`;
          ctx.fillStyle = 'rgba(60, 50, 40, 0.85)';
          ctx.textAlign = 'left';

          // Position caption in the white border area (bottom 15% of image)
          const bottomMargin = height * 0.15;
          const xPos = width * 0.06;
          const yPos = height - bottomMargin * 0.55;
          ctx.fillText(caption, xPos, yPos, width * 0.88);
        }
        resolve(canvas.toDataURL('image/jpeg', 0.95));
      };
      img.src = polaroidUrl;
    });
  };
  const handleDownload = async (width: number, height: number, label: string) => {
    setIsProcessing(true);
    const resizedUrl = await generateResizedImage(width, height);
    const link = document.createElement('a');
    link.href = resizedUrl;
    link.download = `polaroid-${label.toLowerCase()}-${width}x${height}-${Date.now()}.jpg`;
    link.click();
    setIsProcessing(false);
  };
  const handleShare = async () => {
    try {
      const response = await fetch(polaroidUrl);
      const blob = await response.blob();
      const file = new File([blob], `polaroid-${Date.now()}.jpg`, {
        type: 'image/jpeg'
      });
      if (navigator.share && navigator.canShare({
        files: [file]
      })) {
        await navigator.share({
          files: [file],
          title: 'My Polaroid Photo',
          text: 'Check out my Polaroid photo!'
        });
      } else if (navigator.share) {
        await navigator.share({
          title: 'My Polaroid Photo',
          text: 'Check out my Polaroid photo!',
          url: polaroidUrl
        });
      } else {
        // Fallback: copy to clipboard
        await navigator.clipboard.writeText(polaroidUrl);
        alert('Image URL copied to clipboard!');
      }
    } catch (error) {
      console.log('Share cancelled or failed:', error);
    }
  };
  return <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-card rounded-2xl shadow-polaroid max-w-sm w-full p-6 animate-fade-in-up">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-card-foreground">Download & Share</h3>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-muted transition-colors">
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>

        {/* Size Presets */}
        <div className="space-y-3 mb-6">
          <p className="text-sm text-muted-foreground font-medium">Download Size</p>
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

        {/* Custom Size */}
        

        {/* Share Button */}
        <div className="pt-3 border-t border-border">
          <button
            onClick={handleShare}
            className={cn(
              "w-full flex items-center justify-between p-3 rounded-xl",
              "bg-secondary hover:bg-secondary/80 transition-colors"
            )}
          >
            <div className="flex items-center gap-3">
              <Share2 className="w-4 h-4 text-muted-foreground" />
              <span className="font-medium text-secondary-foreground">Share</span>
            </div>
            <span className="text-sm text-muted-foreground">Send to apps</span>
          </button>
        </div>
      </div>
    </div>;
}
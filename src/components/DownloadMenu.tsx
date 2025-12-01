import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Download, Share2, X } from 'lucide-react';

interface SizePreset {
  label: string;
  width: number;
  height: number;
}

const SIZE_PRESETS: SizePreset[] = [
  { label: 'Small', width: 600, height: 750 },
  { label: 'Medium', width: 1200, height: 1500 },
  { label: 'Large', width: 1800, height: 2250 },
];

interface DownloadMenuProps {
  polaroidUrl: string;
  onClose: () => void;
}

export function DownloadMenu({ polaroidUrl, onClose }: DownloadMenuProps) {
  const [customWidth, setCustomWidth] = useState(1200);
  const [customHeight, setCustomHeight] = useState(1500);
  const [isProcessing, setIsProcessing] = useState(false);

  const generateResizedImage = (width: number, height: number): Promise<string> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return resolve(polaroidUrl);
        
        ctx.drawImage(img, 0, 0, width, height);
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
      const file = new File([blob], `polaroid-${Date.now()}.jpg`, { type: 'image/jpeg' });

      if (navigator.share && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: 'My Polaroid Photo',
          text: 'Check out my Polaroid photo!',
        });
      } else if (navigator.share) {
        await navigator.share({
          title: 'My Polaroid Photo',
          text: 'Check out my Polaroid photo!',
          url: polaroidUrl,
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

  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-card rounded-2xl shadow-polaroid max-w-sm w-full p-6 animate-fade-in-up">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-card-foreground">Download & Share</h3>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-muted transition-colors"
          >
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>

        {/* Size Presets */}
        <div className="space-y-3 mb-6">
          <p className="text-sm text-muted-foreground font-medium">Download Size</p>
          {SIZE_PRESETS.map((preset) => (
            <button
              key={preset.label}
              onClick={() => handleDownload(preset.width, preset.height, preset.label)}
              disabled={isProcessing}
              className={cn(
                "w-full flex items-center justify-between p-3 rounded-xl",
                "bg-secondary hover:bg-secondary/80 transition-colors",
                "disabled:opacity-50 disabled:cursor-not-allowed"
              )}
            >
              <div className="flex items-center gap-3">
                <Download className="w-4 h-4 text-muted-foreground" />
                <span className="font-medium text-secondary-foreground">{preset.label}</span>
              </div>
              <span className="text-sm text-muted-foreground">
                {preset.width} × {preset.height}
              </span>
            </button>
          ))}
        </div>

        {/* Custom Size */}
        <div className="mb-6">
          <p className="text-sm text-muted-foreground font-medium mb-3">Custom Size</p>
          <div className="flex items-center gap-2 mb-3">
            <input
              type="number"
              value={customWidth}
              onChange={(e) => setCustomWidth(Math.max(100, parseInt(e.target.value) || 100))}
              className="flex-1 px-3 py-2 rounded-lg bg-secondary text-secondary-foreground text-center text-sm border border-border focus:outline-none focus:ring-2 focus:ring-ring"
              min={100}
              max={4000}
            />
            <span className="text-muted-foreground">×</span>
            <input
              type="number"
              value={customHeight}
              onChange={(e) => setCustomHeight(Math.max(100, parseInt(e.target.value) || 100))}
              className="flex-1 px-3 py-2 rounded-lg bg-secondary text-secondary-foreground text-center text-sm border border-border focus:outline-none focus:ring-2 focus:ring-ring"
              min={100}
              max={5000}
            />
          </div>
          <button
            onClick={() => handleDownload(customWidth, customHeight, 'custom')}
            disabled={isProcessing}
            className={cn(
              "w-full flex items-center justify-center gap-2 p-3 rounded-xl",
              "bg-primary text-primary-foreground",
              "hover:bg-primary/90 transition-colors",
              "disabled:opacity-50 disabled:cursor-not-allowed"
            )}
          >
            <Download className="w-4 h-4" />
            <span className="font-medium">Download Custom</span>
          </button>
        </div>

        {/* Share Button */}
        <button
          onClick={handleShare}
          className={cn(
            "w-full flex items-center justify-center gap-2 p-3 rounded-xl",
            "bg-accent text-accent-foreground",
            "hover:bg-accent/90 transition-colors"
          )}
        >
          <Share2 className="w-4 h-4" />
          <span className="font-medium">Share Photo</span>
        </button>
      </div>
    </div>
  );
}

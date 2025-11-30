import { useState } from 'react';
import { cn } from '@/lib/utils';

interface ShutterButtonProps {
  onClick: () => void;
  disabled?: boolean;
}

export function ShutterButton({ onClick, disabled }: ShutterButtonProps) {
  const [isPressed, setIsPressed] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);

  const handleClick = () => {
    if (disabled) return;
    
    setIsPressed(true);
    onClick();
    
    setTimeout(() => setIsPressed(false), 100);
  };

  return (
    <div className="relative">
      <button
        onClick={handleClick}
        disabled={disabled}
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
        className={cn(
          "w-14 h-14 rounded-full bg-shutter",
          "shadow-shutter-glow shutter-glow",
          "transition-all duration-200 ease-out",
          "hover:scale-110 active:scale-95",
          "focus:outline-none focus:ring-2 focus:ring-accent/50 focus:ring-offset-2 focus:ring-offset-camera-body",
          "disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100",
          isPressed && "animate-shutter-press"
        )}
        aria-label="Take photo"
      >
        {/* Inner circle highlight */}
        <div className="absolute inset-2 rounded-full bg-gradient-to-b from-white/20 to-transparent pointer-events-none" />
      </button>

      {/* Tooltip */}
      {showTooltip && !disabled && (
        <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 whitespace-nowrap">
          <span className="font-handwritten text-sm text-muted-foreground italic">
            Click to Snap!
          </span>
        </div>
      )}
    </div>
  );
}

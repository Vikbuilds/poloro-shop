import { useState } from 'react';
import { cn } from '@/lib/utils';

interface ShutterButtonProps {
  onClick: () => void;
  disabled?: boolean;
}

export function ShutterButton({ onClick, disabled }: ShutterButtonProps) {
  const [isPressed, setIsPressed] = useState(false);

  const handleClick = () => {
    if (disabled) return;
    
    setIsPressed(true);
    onClick();
    
    setTimeout(() => setIsPressed(false), 100);
  };

  return (
    <button
      onClick={handleClick}
      disabled={disabled}
      className={cn(
        "w-12 h-12 rounded-full",
        "op-cam-btn flex items-center justify-center",
        "transition-all duration-200 ease-out",
        "focus:outline-none focus:ring-2 focus:ring-[#ff5500]/50",
        "disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:active:scale-100",
        isPressed && "animate-shutter-press"
      )}
      aria-label="Take photo"
    >
      {/* Inner orange dot */}
      <div className="w-3 h-3 rounded-full op-cam-shutter-dot shadow-inner" />
    </button>
  );
}

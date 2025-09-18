import React from 'react';
import { Languages } from 'lucide-react';

interface LanguageButtonProps {
  mounted: boolean;
  onLanguageToggle: () => void;
}

export const LanguageButton: React.FC<LanguageButtonProps> = ({
  mounted,
  onLanguageToggle,
}) => {
  return (
    <button
      onClick={onLanguageToggle}
      className={`
        flex items-center justify-center
        w-9 h-9 sm:w-10 sm:h-10
        rounded-md sm:rounded-lg
        bg-muted/20 hover:bg-muted/40
        transition-all duration-300 ease-out
        ${mounted ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}
      `}
      style={{ transitionDelay: mounted ? '150ms' : '0ms' }}
    >
      <Languages className="w-5 h-5 sm:w-6 sm:h-6 text-muted-foreground" />
    </button>
  );
};

import React from 'react';

interface LogoProps {
  className?: string;
  variant?: 'horizontal' | 'vertical' | 'icon-only';
  size?: 'sm' | 'md' | 'lg';
  lightText?: boolean; // force text to be white for dark headers/backgrounds
}

export const Logo: React.FC<LogoProps> = ({ 
  className = '', 
  variant = 'horizontal', 
  size = 'md',
  lightText = false
}) => {
  const iconSizes = {
    sm: 'h-6 w-6',
    md: 'h-8 w-8',
    lg: 'h-20 w-20'
  };

  const textSizes = {
    sm: 'text-base',
    md: 'text-xl',
    lg: 'text-3xl'
  };

  const taglineSizes = {
    sm: 'text-[9px]',
    md: 'text-xs',
    lg: 'text-sm'
  };

  const selectedIconSize = iconSizes[size];
  const selectedTextSize = textSizes[size];
  const selectedTaglineSize = taglineSizes[size];

  const primaryTextClass = lightText 
    ? 'text-white' 
    : 'text-slate-900 dark:text-white';

  const accentTextClass = lightText 
    ? 'text-teal-400' 
    : 'text-teal-600 dark:text-teal-400';

  const taglineTextClass = lightText 
    ? 'text-slate-400' 
    : 'text-slate-500 dark:text-slate-400';

  // Render SVG Icon (Shopping bag with stylized S-orbit)
  const renderIcon = () => (
    <svg 
      className={`${selectedIconSize} shrink-0`} 
      viewBox="0 0 100 100" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Sparkles / Stars */}
      <path d="M12 25L14 29L18 30L14 31L12 35L10 31L6 30L10 29L12 25Z" fill="#10B981" opacity="0.8" />
      <path d="M85 58L86.5 61L89.5 61.5L86.5 62L85 65L83.5 62L80.5 61.5L83.5 61L85 58Z" fill="#10B981" opacity="0.8" />

      {/* Bag Handle */}
      <path 
        d="M36 34C36 24.5 40.5 20 50 20C59.5 20 64 24.5 64 34" 
        stroke="#047857" 
        strokeWidth="6.5" 
        strokeLinecap="round" 
      />

      {/* Bag Body (Rounded Trapezoid) */}
      <path 
        d="M26 34C26 30 29 27 33 27H67C71 27 74 30 74 34L79 73C79.5 77.5 76 81.5 71.5 81.5H28.5C24 81.5 20.5 77.5 21 73L26 34Z" 
        fill="url(#bag-gradient)" 
      />

      {/* S-Orbit Ring (Inner S curve overlay) */}
      <path 
        d="M45 42C38 42 35 45 35 48.5C35 55 58 52 58 60C58 64.5 53.5 67 46 67" 
        stroke="#FFFFFF" 
        strokeWidth="7" 
        strokeLinecap="round" 
        strokeLinejoin="round" 
      />
      <path 
        d="M57 41.5C53.5 41.5 50.5 42 48 42.5" 
        stroke="#FFFFFF" 
        strokeWidth="7" 
        strokeLinecap="round" 
      />
      <path 
        d="M38 67C41 67 43.5 66.5 45.5 66" 
        stroke="#FFFFFF" 
        strokeWidth="7" 
        strokeLinecap="round" 
      />

      {/* Orbit Swoosh Ring */}
      <path 
        d="M16 67C16 57 42 53.5 59 47C76 40.5 84 38 84 43C84 48 57 56 38 62.5C19 69 16 72 16 67Z" 
        fill="url(#orbit-gradient)" 
        opacity="0.95"
      />

      {/* Gradients declarations */}
      <defs>
        <linearGradient id="bag-gradient" x1="50" y1="27" x2="50" y2="81.5" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#059669" />
        </linearGradient>
        <linearGradient id="orbit-gradient" x1="16" y1="55" x2="84" y2="43" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#34D399" />
          <stop offset="50%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#059669" />
        </linearGradient>
      </defs>
    </svg>
  );

  if (variant === 'icon-only') {
    return <div className={`flex items-center justify-center ${className}`}>{renderIcon()}</div>;
  }

  if (variant === 'vertical') {
    return (
      <div className={`flex flex-col items-center text-center ${className}`}>
        {renderIcon()}
        <h1 className={`font-display font-extrabold ${selectedTextSize} ${primaryTextClass} tracking-tight mt-4`}>
          Shop<span className={accentTextClass}>Sphere</span>
        </h1>
        <div className="w-12 h-0.5 bg-teal-500 my-2 rounded-full" />
        <p className={`font-sans font-medium uppercase tracking-widest ${taglineTextClass} ${selectedTaglineSize}`}>
          Shop Smarter. Live Better.
        </p>
      </div>
    );
  }

  // Default Horizontal
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      {renderIcon()}
      <div className="flex flex-col">
        <span className={`font-display font-extrabold ${selectedTextSize} ${primaryTextClass} tracking-tight leading-none`}>
          Shop<span className={accentTextClass}>Sphere</span>
        </span>
        {size !== 'sm' && (
          <span className={`text-[9px] font-sans font-medium uppercase tracking-wider mt-1 ${taglineTextClass}`}>
            Shop Smarter. Live Better.
          </span>
        )}
      </div>
    </div>
  );
};

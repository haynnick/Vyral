import React from 'react';

interface VyralLogoProps {
  size?: number | string;
  variant?: 'mark-only' | 'boxed' | 'full';
  className?: string;
  glyphColor?: string;
  boxBgColor?: string;
  textColor?: string;
}

export const VyralMark: React.FC<{ size?: number; color?: string; className?: string }> = ({
  size = 28,
  color = 'currentColor',
  className = '',
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
      aria-label="Vyral mark"
    >
      {/* Top chevron (V shape) */}
      <path
        d="M34 26 L50 49 L66 26"
        stroke={color}
        strokeWidth="11"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Bottom Y shape (inverted chevron + vertical stem) */}
      <path
        d="M34 49 L50 72 L66 49"
        stroke={color}
        strokeWidth="11"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M50 72 L50 86"
        stroke={color}
        strokeWidth="11"
        strokeLinecap="round"
      />
    </svg>
  );
};

export const VyralLogo: React.FC<VyralLogoProps> = ({
  size = 32,
  variant = 'full',
  className = '',
  glyphColor = '#FFFFFF',
  boxBgColor = '#16a34a',
  textColor = '#FFFFFF',
}) => {
  const numericSize = typeof size === 'number' ? size : 32;

  if (variant === 'mark-only') {
    return <VyralMark size={numericSize} color={glyphColor} className={className} />;
  }

  if (variant === 'boxed') {
    return (
      <div
        style={{
          width: numericSize,
          height: numericSize,
          backgroundColor: boxBgColor,
          borderRadius: Math.max(6, Math.round(numericSize * 0.24)),
        }}
        className={`flex items-center justify-center shadow-xs transition-transform duration-200 hover:scale-105 shrink-0 ${className}`}
      >
        <VyralMark size={Math.round(numericSize * 0.78)} color={glyphColor} />
      </div>
    );
  }

  return (
    <div className={`flex items-center gap-2.5 select-none ${className}`}>
      <div
        style={{
          width: numericSize,
          height: numericSize,
          backgroundColor: boxBgColor,
          borderRadius: Math.max(7, Math.round(numericSize * 0.24)),
        }}
        className="flex items-center justify-center shadow-xs shrink-0"
      >
        <VyralMark size={Math.round(numericSize * 0.78)} color={glyphColor} />
      </div>
      <span
        style={{ color: textColor }}
        className="font-extrabold tracking-tight text-[1.25rem] leading-none"
      >
        Vyral
      </span>
    </div>
  );
};

export default VyralLogo;

import React, { useId } from 'react';

interface AthenaeumLogoProps {
  className?: string;
  showFrame?: boolean;
}

export const AthenaeumLogo: React.FC<AthenaeumLogoProps> = ({
  className = 'w-10 h-10',
  showFrame = true,
}) => {
  const uid = useId().replace(/:/g, '');
  const goldLightId = `ath-gl-${uid}`;
  const goldRichId = `ath-gr-${uid}`;
  const goldRibbonId = `ath-rb-${uid}`;
  const glowId = `ath-glow-${uid}`;

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        {/* Sunlit champagne gold — Left sculpted page wing */}
        <linearGradient id={goldLightId} x1="14" y1="10" x2="34" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF7E6" />
          <stop offset="48%" stopColor="#ECC783" />
          <stop offset="100%" stopColor="#BA883C" />
        </linearGradient>

        {/* Brushed warm bronze-gold — Right sculpted cover wing (dimensional book shadow) */}
        <linearGradient id={goldRichId} x1="32" y1="10" x2="52" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F2D194" />
          <stop offset="46%" stopColor="#CFA052" />
          <stop offset="100%" stopColor="#8C5E22" />
        </linearGradient>

        {/* Satin champagne gold — Central silk bookmark ribbon */}
        <linearGradient id={goldRibbonId} x1="32" y1="40" x2="32" y2="53" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDF0D2" />
          <stop offset="100%" stopColor="#C18B3B" />
        </linearGradient>

        {/* Subtle warm midnight library ambient glow */}
        <radialGradient id={glowId} cx="50%" cy="22%" r="60%">
          <stop offset="0%" stopColor="#E6B96E" stopOpacity="0.16" />
          <stop offset="72%" stopColor="#0C0F16" stopOpacity="0" />
        </radialGradient>
      </defs>

      {showFrame && (
        <>
          <rect x="2" y="2" width="60" height="60" rx="15" fill="#090B10" />
          <rect x="2" y="2" width="60" height="60" rx="15" fill={`url(#${glowId})`} />
          <rect
            x="2"
            y="2"
            width="60"
            height="60"
            rx="15"
            stroke={`url(#${goldRichId})`}
            strokeOpacity="0.34"
            strokeWidth="1.15"
          />
        </>
      )}

      {/* Left Unified Form: Left Pillar of "A" + Left Open Book Page (zero overlap seam) */}
      <path
        d="M30.9 11.5L13.8 50.2Q18.6 47.9 23.0 49.0L25.4 41.5Q28.5 39.2 31.1 40.7V37.4Q28.6 35.8 26.4 37.6L30.9 24.4Z"
        fill={`url(#${goldLightId})`}
      />

      {/* Right Unified Form: Exact Symmetric Mirror — Right Pillar of "A" + Right Open Book Page */}
      <path
        d="M33.1 11.5L50.2 50.2Q45.4 47.9 41.0 49.0L38.6 41.5Q35.5 39.2 32.9 40.7V37.4Q35.4 35.8 37.6 37.6L33.1 24.4Z"
        fill={`url(#${goldRichId})`}
      />

      {/* Hanging Silk Bookmark Ribbon nested seamlessly below the book spine valley */}
      <path
        d="M29.7 41.8L32 43.2L34.3 41.8V52.2L32 49.7L29.7 52.2Z"
        fill={`url(#${goldRibbonId})`}
      />
    </svg>
  );
};

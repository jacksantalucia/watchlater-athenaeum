import React, { useEffect, useState } from 'react';
import {
  Atom,
  Bookmark,
  Briefcase,
  Code2,
  Coffee,
  Compass,
  Film,
  Globe,
  Layers,
  Palette,
  Sparkles,
} from 'lucide-react';
import type { CategoryId, PlatformId } from '../types/library';
import { getCategoryMeta } from '../data/categories';

export const PLATFORM_META: Record<
  PlatformId,
  { label: string; shortLabel: string; color: string; bg: string; border: string }
> = {
  youtube: {
    label: 'YouTube',
    shortLabel: 'YouTube',
    color: '#FF7575',
    bg: 'rgba(220, 38, 38, 0.16)',
    border: 'rgba(248, 113, 113, 0.3)',
  },
  'youtube-shorts': {
    label: 'YT Shorts',
    shortLabel: 'Shorts',
    color: '#FF8566',
    bg: 'rgba(234, 88, 12, 0.16)',
    border: 'rgba(251, 146, 60, 0.32)',
  },
  tiktok: {
    label: 'TikTok',
    shortLabel: 'TikTok',
    color: '#67E8F9',
    bg: 'rgba(6, 182, 212, 0.15)',
    border: 'rgba(103, 232, 249, 0.3)',
  },
  instagram: {
    label: 'Instagram',
    shortLabel: 'IG',
    color: '#F472B6',
    bg: 'rgba(219, 39, 119, 0.16)',
    border: 'rgba(244, 114, 182, 0.32)',
  },
  facebook: {
    label: 'Facebook',
    shortLabel: 'Facebook',
    color: '#93C5FD',
    bg: 'rgba(37, 99, 235, 0.18)',
    border: 'rgba(147, 197, 253, 0.32)',
  },
  threads: {
    label: 'Threads',
    shortLabel: 'Threads',
    color: '#D8B4FE',
    bg: 'rgba(168, 85, 247, 0.16)',
    border: 'rgba(216, 180, 254, 0.32)',
  },
  x: {
    label: 'X',
    shortLabel: 'X',
    color: '#E5E7EB',
    bg: 'rgba(255, 255, 255, 0.11)',
    border: 'rgba(255, 255, 255, 0.26)',
  },
  web: {
    label: 'Web Article',
    shortLabel: 'Web',
    color: '#E6C285',
    bg: 'rgba(214, 168, 94, 0.16)',
    border: 'rgba(214, 168, 94, 0.32)',
  },
};

export function PlatformLogo({
  platform,
  className = 'w-3.5 h-3.5',
}: {
  platform: PlatformId | 'all';
  className?: string;
}) {
  switch (platform) {
    case 'all':
      return <Layers className={className} />;

    case 'youtube':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M23.5 6.19a3.02 3.02 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.5A3.02 3.02 0 0 0 .5 6.19C0 8.08 0 12 0 12s0 3.92.5 5.81a3.02 3.02 0 0 0 2.12 2.14c1.88.5 9.38.5 9.38.5s7.5 0 9.38-.5a3.02 3.02 0 0 0 2.12-2.14C24 15.92 24 12 24 12s0-3.92-.5-5.81ZM9.6 15.57V8.43L15.82 12 9.6 15.57Z" />
        </svg>
      );

    case 'youtube-shorts':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M17.77 10.32 16.57 9.8l1.2-.52a4.68 4.68 0 0 0 2.47-6.15 4.7 4.7 0 0 0-6.17-2.46L6.23 4.02a4.68 4.68 0 0 0-2.47 6.15 4.68 4.68 0 0 0 2.47 2.46l1.2.52-1.2.52a4.68 4.68 0 0 0-2.47 6.15 4.7 4.7 0 0 0 6.17 2.46l7.84-3.35a4.68 4.68 0 0 0 2.47-6.15 4.68 4.68 0 0 0-2.47-2.46ZM10 15.2V8.8l5.5 3.2-5.5 3.2Z" />
        </svg>
      );

    case 'tiktok':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.29 0 .58.04.86.12V9.4a6.33 6.33 0 0 0-.86-.06A6.34 6.34 0 0 0 3.14 15.68 6.34 6.34 0 0 0 15.82 15.68V8.73a8.2 8.2 0 0 0 4.78 1.53V6.82c-.34 0-.68-.04-1.01-.13Z" />
        </svg>
      );

    case 'instagram':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <rect width="19" height="19" x="2.5" y="2.5" rx="5.2" ry="5.2" />
          <circle cx="12" cy="12" r="4.2" />
          <circle cx="17.3" cy="6.7" r="1.1" fill="currentColor" stroke="none" />
        </svg>
      );

    case 'facebook':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M22.675 12.067C22.675 6.136 17.896 1.33 12 1.33 6.104 1.33 1.325 6.136 1.325 12.067c0 5.36 3.902 9.803 9.003 10.608v-7.503H7.62v-3.105h2.708V9.7c0-2.688 1.593-4.173 4.03-4.173 1.168 0 2.389.21 2.389.21v2.642h-1.345c-1.326 0-1.74.828-1.74 1.678v2.01h2.961l-.473 3.105h-2.488v7.503c5.101-.805 9.013-5.248 9.013-10.608Z" />
        </svg>
      );

    case 'threads':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M12.186 24h-.007c-3.581-.024-6.334-1.205-8.184-3.509C2.35 18.44 1.5 15.586 1.472 12.01v-.017c.03-3.579.879-6.43 2.525-8.482C5.845 1.205 8.6.024 12.18 0h.014c2.746.02 5.043.725 6.826 2.098 1.677 1.29 2.858 3.13 3.509 5.467l-2.04.569c-1.104-3.96-3.898-5.984-8.304-6.015-2.91.022-5.11.936-6.54 2.717C4.307 6.504 3.616 8.914 3.589 12c.027 3.086.718 5.496 2.057 7.164 1.43 1.783 3.631 2.698 6.54 2.717 2.623-.02 4.358-.631 5.8-2.045 1.647-1.613 1.618-3.593 1.09-4.798-.31-.71-.873-1.3-1.634-1.75-.192 1.352-.622 2.446-1.284 3.272-.886 1.102-2.14 1.704-3.73 1.79-1.202.065-2.361-.218-3.259-.801-1.063-.689-1.685-1.74-1.752-2.964-.065-1.19.408-2.285 1.33-3.082.88-.76 2.119-1.207 3.583-1.291a13.853 13.853 0 0 1 3.02.142c-.126-.742-.375-1.332-.75-1.757-.513-.586-1.308-.883-2.359-.89h-.029c-.844 0-1.992.232-2.721 1.32L7.734 7.847c.98-1.454 2.568-2.256 4.478-2.256h.044c3.194.02 5.097 1.975 5.287 5.388.108.046.216.094.321.142 1.49.7 2.58 1.761 3.154 3.07.797 1.82.871 4.79-1.548 7.158-1.85 1.81-4.094 2.628-7.277 2.65Zm1.003-11.69c-.242 0-.487.007-.739.021-1.836.103-2.98.946-2.916 2.143.067 1.256 1.452 1.839 2.784 1.767 1.224-.065 2.818-.543 3.086-3.71a10.5 10.5 0 0 0-2.215-.221Z" />
        </svg>
      );

    case 'x':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z" />
        </svg>
      );

    case 'web':
    default:
      return <Globe className={className} />;
  }
}

export function CategoryIcon({
  icon,
  className = 'w-4 h-4',
}: {
  icon: string;
  className?: string;
}) {
  switch (icon) {
    case 'Sparkles':
      return <Sparkles className={className} />;
    case 'Code2':
      return <Code2 className={className} />;
    case 'Briefcase':
      return <Briefcase className={className} />;
    case 'Palette':
      return <Palette className={className} />;
    case 'Compass':
      return <Compass className={className} />;
    case 'Atom':
      return <Atom className={className} />;
    case 'Coffee':
      return <Coffee className={className} />;
    case 'Film':
      return <Film className={className} />;
    default:
      return <Bookmark className={className} />;
  }
}

export function PlatformBadge({
  platform,
  contentType,
  compact = false,
}: {
  platform: PlatformId;
  contentType?: string;
  compact?: boolean;
}) {
  const meta = PLATFORM_META[platform] || PLATFORM_META.web;

  return (
    <span
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium tracking-wide backdrop-blur-md"
      style={{
        color: meta.color,
        backgroundColor: meta.bg,
        border: `1px solid ${meta.border}`,
      }}
    >
      <PlatformLogo platform={platform} className="w-3 h-3 shrink-0" />
      <span>{compact ? meta.shortLabel : meta.label}</span>
      {!compact && contentType && contentType !== 'Video' && contentType !== 'Article' && (
        <span className="opacity-70 border-l border-current/30 pl-1.5">{contentType}</span>
      )}
    </span>
  );
}

const GENERIC_PLACEHOLDER_IMG_RE =
  /(rsrc\.php|static\.xx\.fbcdn\.net\/rsrc|facebook\.com\/images\/fb_icon|instagram\.com\/static\/images|favicon\.ico|apple-touch-icon)/i;

export function EditorialCover({
  src,
  title,
  category,
  catalogueId,
  className = '',
  imgClassName = '',
}: {
  src?: string;
  title: string;
  category: CategoryId;
  catalogueId: string;
  className?: string;
  imgClassName?: string;
}) {
  const [failed, setFailed] = useState(false);
  const [isPortrait, setIsPortrait] = useState(false);
  const cat = getCategoryMeta(category);

  useEffect(() => {
    setFailed(false);
    setIsPortrait(false);
  }, [src]);

  const usableSrc = src && !GENERIC_PLACEHOLDER_IMG_RE.test(src) ? src : '';

  if (usableSrc && !failed) {
    return (
      <div className={`relative overflow-hidden bg-[#090B10] ${className}`}>
        {isPortrait ? (
          <>
            {/* Ambient cinema blurred backdrop so vertical Reels / Shorts / Screenshots show uncropped */}
            <img
              src={usableSrc}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 w-full h-full object-cover blur-2xl scale-110 opacity-45 pointer-events-none"
            />
            <div className="absolute inset-0 bg-[#07080B]/35 pointer-events-none" />
            <div className="relative z-[1] w-full h-full flex items-center justify-center p-2">
              <img
                src={usableSrc}
                alt={title}
                loading="lazy"
                onError={() => setFailed(true)}
                className={`max-w-full max-h-full w-auto h-full object-contain rounded-lg shadow-[0_10px_32px_rgba(0,0,0,0.85)] transition-transform duration-500 ${imgClassName}`}
              />
            </div>
          </>
        ) : (
          <img
            src={usableSrc}
            alt={title}
            loading="lazy"
            onLoad={(e) => {
              const el = e.currentTarget;
              if (el.naturalWidth < 120 || el.naturalHeight < 120) {
                setFailed(true);
                return;
              }
              // Portrait or near-square covers (IG/FB Reels, TikTok, Shorts, mobile screenshots)
              if (el.naturalHeight > el.naturalWidth * 0.92) {
                setIsPortrait(true);
              }
            }}
            onError={() => setFailed(true)}
            className={`w-full h-full object-cover object-center ${imgClassName}`}
          />
        )}
      </div>
    );
  }

  // Luxury Editorial Title Cover (when FB/IG Reel or link has no cover image)
  return (
    <div
      className={`relative overflow-hidden flex flex-col justify-center px-6 pt-12 pb-10 ${className}`}
      style={{
        background: `radial-gradient(circle at 80% 18%, ${cat.accent}33 0%, rgba(16, 20, 30, 0.97) 58%, #080A0F 100%)`,
      }}
    >
      <div
        className="absolute inset-0 opacity-18 pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(rgba(214,168,94,0.16) 1px, transparent 1px), linear-gradient(90deg, rgba(214,168,94,0.16) 1px, transparent 1px)',
          backgroundSize: '26px 26px',
        }}
      />
      <div
        className="absolute left-0 top-12 bottom-10 w-[3px] rounded-r-full opacity-75"
        style={{ backgroundColor: cat.accent }}
      />
      <div className="relative space-y-2">
        <p
          className="text-[10px] font-mono-archival tracking-[0.2em] uppercase opacity-90"
          style={{ color: cat.accent }}
        >
          {cat.name}
        </p>
        <p className="font-editorial text-[20px] sm:text-[22px] font-semibold leading-[1.32] text-[#F7F2E8] line-clamp-3 drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)]">
          {title}
        </p>
      </div>
    </div>
  );
}

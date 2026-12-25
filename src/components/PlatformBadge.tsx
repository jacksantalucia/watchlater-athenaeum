import React, { useState } from 'react';
import {
  Atom,
  Bookmark,
  Briefcase,
  Code2,
  Coffee,
  Compass,
  Film,
  Globe,
  Palette,
  Play,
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
    border: 'rgba(248, 113, 113, 0.28)',
  },
  'youtube-shorts': {
    label: 'YT Shorts',
    shortLabel: 'Shorts',
    color: '#FF8566',
    bg: 'rgba(234, 88, 12, 0.16)',
    border: 'rgba(251, 146, 60, 0.3)',
  },
  tiktok: {
    label: 'TikTok',
    shortLabel: 'TikTok',
    color: '#67E8F9',
    bg: 'rgba(6, 182, 212, 0.15)',
    border: 'rgba(103, 232, 249, 0.28)',
  },
  instagram: {
    label: 'Instagram',
    shortLabel: 'IG',
    color: '#F472B6',
    bg: 'rgba(219, 39, 119, 0.16)',
    border: 'rgba(244, 114, 182, 0.3)',
  },
  facebook: {
    label: 'Facebook',
    shortLabel: 'Facebook',
    color: '#93C5FD',
    bg: 'rgba(37, 99, 235, 0.18)',
    border: 'rgba(147, 197, 253, 0.3)',
  },
  x: {
    label: 'X / Twitter',
    shortLabel: 'X',
    color: '#E5E7EB',
    bg: 'rgba(255, 255, 255, 0.1)',
    border: 'rgba(255, 255, 255, 0.22)',
  },
  web: {
    label: 'Web Article',
    shortLabel: 'Web',
    color: '#E6C285',
    bg: 'rgba(214, 168, 94, 0.16)',
    border: 'rgba(214, 168, 94, 0.3)',
  },
};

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
  const isVideo = ['youtube', 'youtube-shorts', 'tiktok', 'instagram', 'facebook'].includes(platform);

  return (
    <span
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium tracking-wide backdrop-blur-md"
      style={{
        color: meta.color,
        backgroundColor: meta.bg,
        border: `1px solid ${meta.border}`,
      }}
    >
      {isVideo ? <Play className="w-2.5 h-2.5 fill-current" /> : <Globe className="w-2.5 h-2.5" />}
      <span>{compact ? meta.shortLabel : meta.label}</span>
      {!compact && contentType && contentType !== 'Video' && contentType !== 'Article' && (
        <span className="opacity-70 border-l border-current/30 pl-1.5">{contentType}</span>
      )}
    </span>
  );
}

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
  const cat = getCategoryMeta(category);

  if (src && !failed) {
    return (
      <div className={`relative overflow-hidden bg-[#0B0E14] ${className}`}>
        <img
          src={src}
          alt={title}
          loading="lazy"
          onError={() => setFailed(true)}
          className={`w-full h-full object-cover ${imgClassName}`}
        />
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden flex flex-col justify-between p-5 ${className}`}
      style={{
        background: `radial-gradient(circle at 82% 18%, ${cat.accent}2B 0%, rgba(15, 19, 28, 0.96) 56%, #090B10 100%)`,
      }}
    >
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'linear-gradient(rgba(214,168,94,0.16) 1px, transparent 1px), linear-gradient(90deg, rgba(214,168,94,0.16) 1px, transparent 1px)',
          backgroundSize: '26px 26px',
        }}
      />
      <div className="relative flex items-center justify-between text-[10px] font-mono-archival tracking-[0.22em] text-[#D6A85E]/80 uppercase">
        <span>{catalogueId}</span>
        <span>{cat.name}</span>
      </div>
      <div className="relative my-auto py-3">
        <p className="font-editorial text-xl sm:text-2xl leading-snug text-[#F4EFE6]/90 line-clamp-3">
          {title}
        </p>
      </div>
      <div className="relative h-px w-12 bg-gradient-to-r from-[#D6A85E]/70 to-transparent" />
    </div>
  );
}

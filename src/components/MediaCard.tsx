import React from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  Clock,
  FileText,
  Play,
  Star,
} from 'lucide-react';
import type { LibraryItem } from '../types/library';
import { getCategoryMeta } from '../data/categories';
import { EditorialCover, PlatformBadge } from './PlatformBadge';
import type { ViewMode } from './ShelfFilters';

interface MediaCardProps {
  item: LibraryItem;
  viewMode: ViewMode;
  onInspect: (item: LibraryItem) => void;
  onToggleWatched: (item: LibraryItem) => void;
  onToggleFavorite: (item: LibraryItem) => void;
  onTagClick: (tag: string) => void;
}

function formatDateTh(iso: string): string {
  try {
    return new Intl.DateTimeFormat('th-TH', {
      day: 'numeric',
      month: 'short',
      year: '2-digit',
    }).format(new Date(iso));
  } catch {
    return '';
  }
}

export const MediaCard: React.FC<MediaCardProps> = ({
  item,
  viewMode,
  onInspect,
  onToggleWatched,
  onToggleFavorite,
  onTagClick,
}) => {
  const cat = getCategoryMeta(item.category);
  const isWatched = item.status === 'watched';

  if (viewMode === 'shelf') {
    return (
      <article
        onClick={() => onInspect(item)}
        className={`glass-card group rounded-2xl p-3.5 sm:p-4 flex flex-col sm:flex-row gap-4 sm:gap-5 cursor-pointer ${
          isWatched ? 'opacity-75 hover:opacity-100' : ''
        }`}
      >
        {/* Thumbnail */}
        <div className="relative w-full sm:w-56 md:w-64 aspect-[16/10] shrink-0 rounded-xl overflow-hidden border border-[#F4EFE6]/10">
          <EditorialCover
            src={item.thumbnail}
            title={item.title}
            category={item.category}
            catalogueId={item.catalogueId}
            className="w-full h-full"
            imgClassName="group-hover:scale-[1.03] transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#07080B]/75 via-transparent to-transparent" />
          <div className="absolute top-2.5 left-2.5">
            <PlatformBadge platform={item.platform} compact />
          </div>
          {item.duration && (
            <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-md bg-[#07080B]/80 backdrop-blur-md text-[10px] font-mono-archival text-[#F4EFE6] border border-[#F4EFE6]/10">
              {item.duration}
            </span>
          )}
        </div>

        {/* Details */}
        <div className="flex-1 min-w-0 flex flex-col justify-between gap-2.5">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
              <div className="flex items-center gap-2 text-[11px]">
                <span className="font-mono-archival tracking-widest text-[#938B7E]">
                  {item.catalogueId}
                </span>
                <span className="w-1 h-1 rounded-full bg-[#D6A85E]/50" />
                <span style={{ color: cat.accent }} className="font-medium">
                  {cat.nameTh}
                </span>
                {item.isDemo && (
                  <span className="px-1.5 py-0.5 rounded text-[9px] font-mono-archival uppercase bg-[#F4EFE6]/7 text-[#9C968B]">
                    Sample
                  </span>
                )}
              </div>
              <span className="text-[11px] font-mono-archival text-[#7D766C]">
                {formatDateTh(item.addedAt)}
              </span>
            </div>

            <h3 className="font-editorial text-xl sm:text-2xl font-semibold text-[#F6F1E7] group-hover:text-[#F0CFA0] transition-colors leading-snug line-clamp-2">
              {item.title}
            </h3>

            <p className="text-xs sm:text-sm text-[#B2AA9E] leading-relaxed mt-1.5 line-clamp-2">
              {item.summary}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#F4EFE6]/7">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs text-[#D5CEC2] font-medium mr-1">{item.author}</span>
              {item.tags.slice(0, 3).map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onTagClick(tag);
                  }}
                  className="px-2 py-0.5 rounded-full bg-[#F4EFE6]/5 hover:bg-[#D6A85E]/15 border border-[#F4EFE6]/8 text-[10px] text-[#ACA497] hover:text-[#F0CFA0] transition-colors cursor-pointer"
                >
                  #{tag}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleFavorite(item);
                }}
                className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                  item.isFavorite
                    ? 'bg-[#D6A85E]/18 border-[#D6A85E]/40 text-[#F0CFA0]'
                    : 'bg-transparent border-transparent text-[#857E73] hover:text-[#F0CFA0]'
                }`}
                title="รายการโปรด"
              >
                <Star className={`w-4 h-4 ${item.isFavorite ? 'fill-current' : ''}`} />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleWatched(item);
                }}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer ${
                  isWatched
                    ? 'bg-emerald-500/15 border-emerald-400/35 text-emerald-300'
                    : 'bg-[#F4EFE6]/5 border-[#F4EFE6]/10 text-[#B2AA9E] hover:text-emerald-300 hover:border-emerald-400/35'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{isWatched ? 'ดูแล้ว' : 'ยังไม่ดู'}</span>
              </button>
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="p-1.5 rounded-lg bg-[#F4EFE6]/6 hover:bg-[#D6A85E]/20 border border-[#F4EFE6]/10 text-[#E6C285] transition-colors"
                title="เปิดลิงก์ต้นฉบับ"
              >
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      onClick={() => onInspect(item)}
      className={`glass-card group rounded-[20px] overflow-hidden flex flex-col cursor-pointer ${
        isWatched ? 'opacity-78 hover:opacity-100' : ''
      }`}
    >
      {/* Cover Stage */}
      <div className="relative aspect-[16/10] overflow-hidden bg-[#0A0C11]">
        <EditorialCover
          src={item.thumbnail}
          title={item.title}
          category={item.category}
          catalogueId={item.catalogueId}
          className="w-full h-full"
          imgClassName="group-hover:scale-[1.03] transition-transform duration-700 ease-out"
        />

        {/* Cinema Scrim */}
        <div className="absolute inset-0 z-[2] bg-gradient-to-t from-[#0C0F16] via-[#0C0F16]/15 to-[#07080B]/40 pointer-events-none" />

        {/* Top Row: Platform + Favorite */}
        <div className="absolute top-3 left-3 right-3 z-10 flex items-center justify-between gap-2">
          <PlatformBadge platform={item.platform} contentType={item.contentType} />
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(item);
            }}
            className={`w-8 h-8 rounded-full backdrop-blur-md border flex items-center justify-center transition-all cursor-pointer ${
              item.isFavorite
                ? 'bg-[#D6A85E]/25 border-[#F0CFA0]/60 text-[#F0CFA0]'
                : 'bg-[#07080B]/55 border-[#F4EFE6]/15 text-[#D8D1C5]/80 hover:text-[#F0CFA0] hover:border-[#D6A85E]/45'
            }`}
            title="รายการโปรด"
          >
            <Star className={`w-3.5 h-3.5 ${item.isFavorite ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* Hover Center Cinema Play Pill */}
        <div className="absolute inset-0 z-10 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
          <div className="w-12 h-12 rounded-full bg-[#090B10]/75 backdrop-blur-md border border-[#F0CFA0]/50 flex items-center justify-center text-[#F0CFA0] shadow-[0_0_30px_rgba(214,168,94,0.45)] scale-90 group-hover:scale-100 transition-transform duration-300">
            <Play className="w-5 h-5 fill-current translate-x-0.5" />
          </div>
        </div>

        {/* Bottom Overlay: Status + Duration */}
        <div className="absolute bottom-2.5 left-3 right-3 z-10 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className="font-mono-archival text-[10px] tracking-[0.18em] text-[#D8D1C5]/85 bg-[#07080B]/65 backdrop-blur-md px-2 py-0.5 rounded-md border border-[#F4EFE6]/10">
              {item.catalogueId}
            </span>
            {item.detailedSummary && (
              <span
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#D6A85E]/18 backdrop-blur-md border border-[#D6A85E]/35 text-[10px] font-medium text-[#F0CFA0]"
                title="มีสรุปเนื้อหาในวิดีโอ/โพสต์"
              >
                <FileText className="w-2.5 h-2.5" />
                <span>มีสรุป</span>
              </span>
            )}
          </div>
          <div className="flex items-center gap-1.5">
            {isWatched && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/20 backdrop-blur-md border border-emerald-400/35 text-[10px] font-medium text-emerald-300">
                <CheckCircle2 className="w-3 h-3" />
                ดูแล้ว
              </span>
            )}
            {item.duration && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#07080B]/75 backdrop-blur-md border border-[#F4EFE6]/10 text-[10px] font-mono-archival text-[#F4EFE6]">
                <Clock className="w-2.5 h-2.5 text-[#D6A85E]" />
                {item.duration}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Card Body */}
      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          {/* Shelf Label */}
          <div className="flex items-center justify-between gap-2 mb-2">
            <span
              className="inline-flex items-center gap-1.5 text-[11px] font-medium tracking-wide"
              style={{ color: cat.accent }}
            >
              <span
                className="w-1.5 h-1.5 rounded-full"
                style={{ backgroundColor: cat.accent }}
              />
              {cat.nameTh}
            </span>
            <span className="text-[10px] font-mono-archival text-[#7D766C]">
              {formatDateTh(item.addedAt)}
            </span>
          </div>

          {/* Title */}
          <h3 className="font-editorial text-[21px] font-semibold leading-[1.28] text-[#F6F1E7] group-hover:text-[#F0CFA0] transition-colors line-clamp-2">
            {item.title}
          </h3>

          {/* Editorial Description */}
          <p className="text-[13px] leading-relaxed text-[#AFA79B] mt-2 line-clamp-3">
            {item.summary}
          </p>
        </div>

        {/* Footer */}
        <div className="space-y-3 pt-3 border-t border-[#F4EFE6]/7">
          {item.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {item.tags.slice(0, 3).map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onTagClick(tag);
                  }}
                  className="px-2 py-0.5 rounded-full bg-[#F4EFE6]/5 hover:bg-[#D6A85E]/15 border border-[#F4EFE6]/8 text-[10px] text-[#ABA396] hover:text-[#F0CFA0] transition-colors cursor-pointer"
                >
                  #{tag}
                </button>
              ))}
            </div>
          )}

          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-[#D5CEC2] truncate max-w-[55%]">
              {item.author}
            </span>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleWatched(item);
                }}
                className={`px-2.5 py-1 rounded-full text-[11px] font-medium border inline-flex items-center gap-1 transition-colors cursor-pointer ${
                  isWatched
                    ? 'bg-emerald-500/15 border-emerald-400/35 text-emerald-300'
                    : 'bg-[#F4EFE6]/5 border-[#F4EFE6]/10 text-[#ACA497] hover:border-emerald-400/40 hover:text-emerald-300'
                }`}
                title={isWatched ? 'เปลี่ยนเป็นยังไม่ได้ดู' : 'ทำเครื่องหมายว่าดูแล้ว'}
              >
                <CheckCircle2 className="w-3 h-3" />
                <span>{isWatched ? 'ดูแล้ว' : 'เช็คดูแล้ว'}</span>
              </button>

              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="w-7 h-7 rounded-full bg-[#D6A85E]/12 hover:bg-[#D6A85E] border border-[#D6A85E]/30 text-[#F0CFA0] hover:text-[#08090C] flex items-center justify-center transition-all"
                title="เปิดลิงก์ต้นฉบับ"
              >
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
};

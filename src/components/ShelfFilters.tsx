import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowDownUp,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  LayoutGrid,
  Library,
  List,
  Star,
} from 'lucide-react';
import { CATEGORIES } from '../data/categories';
import type { CategoryId, PlatformId } from '../types/library';
import { CategoryIcon, PLATFORM_META, PlatformLogo } from './PlatformBadge';

export type StatusFilter = 'all' | 'unwatched' | 'favorites' | 'watched';
export type SortMode = 'newest' | 'oldest' | 'title';
export type ViewMode = 'grid' | 'shelf';

interface ShelfFiltersProps {
  selectedCategory: CategoryId | 'all';
  onCategoryChange: (cat: CategoryId | 'all') => void;
  categoryCounts: Record<string, number>;
  totalItems: number;
  selectedPlatform: PlatformId | 'all';
  onPlatformChange: (p: PlatformId | 'all') => void;
  statusFilter: StatusFilter;
  onStatusFilterChange: (s: StatusFilter) => void;
  sortMode: SortMode;
  onSortModeChange: (s: SortMode) => void;
  viewMode: ViewMode;
  onViewModeChange: (v: ViewMode) => void;
  resultCount: number;
}

const PLATFORMS: (PlatformId | 'all')[] = [
  'all',
  'youtube',
  'youtube-shorts',
  'tiktok',
  'instagram',
  'facebook',
  'threads',
  'x',
  'web',
];

export const ShelfFilters: React.FC<ShelfFiltersProps> = ({
  selectedCategory,
  onCategoryChange,
  categoryCounts,
  totalItems,
  selectedPlatform,
  onPlatformChange,
  statusFilter,
  onStatusFilterChange,
  sortMode,
  onSortModeChange,
  viewMode,
  onViewModeChange,
  resultCount,
}) => {
  const shelfRef = useRef<HTMLDivElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [allMenuOpen, setAllMenuOpen] = useState(false);

  const updateScrollHints = useCallback(() => {
    const el = shelfRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    updateScrollHints();
    const timer = window.setTimeout(updateScrollHints, 120);
    window.addEventListener('resize', updateScrollHints);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('resize', updateScrollHints);
    };
  }, [updateScrollHints, totalItems]);

  // Smooth horizontal wheel scroll without vertical page jump when hovering the shelf strip
  useEffect(() => {
    const el = shelfRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (el.scrollWidth <= el.clientWidth) return;
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        e.preventDefault();
        el.scrollLeft += e.deltaY;
      }
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);

  // Close Quick-Jump category popover on outside click
  useEffect(() => {
    if (!allMenuOpen) return;
    const onDown = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setAllMenuOpen(false);
      }
    };
    window.addEventListener('mousedown', onDown);
    return () => window.removeEventListener('mousedown', onDown);
  }, [allMenuOpen]);

  const scrollShelves = (dir: 'left' | 'right') => {
    const el = shelfRef.current;
    if (!el) return;
    const step = Math.max(260, el.clientWidth * 0.65);
    el.scrollBy({ left: dir === 'left' ? -step : step, behavior: 'smooth' });
  };

  return (
    <div className="space-y-4 sm:space-y-5 mb-8">
      {/* Section Header */}
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[#D6A85E]">
          <span className="font-mono-archival text-[10px] sm:text-[11px] uppercase tracking-[0.18em] sm:tracking-[0.22em]">
            Library Shelves
          </span>
          <span className="opacity-50">·</span>
          <span className="text-[11px] sm:text-xs font-medium tracking-normal text-[#E6C285]">
            ชั้นหนังสือแยกหมวด
          </span>
        </div>

        <div className="flex items-center justify-between gap-3">
          <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#F4EFE6] leading-tight">
            Curated Collections
          </h2>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <span className="font-mono-archival text-[11px] sm:text-xs text-[#9C968B] whitespace-nowrap">
              แสดง <strong className="text-[#F4EFE6]">{resultCount}</strong> รายการ
            </span>

          {/* Quick-Jump All Categories Popover */}
          <div ref={popoverRef} className="relative">
            <button
              type="button"
              onClick={() => setAllMenuOpen((v) => !v)}
              className={`h-8 px-3 rounded-full border text-[11px] font-medium inline-flex items-center gap-1.5 whitespace-nowrap transition-all cursor-pointer ${
                allMenuOpen
                  ? 'bg-[#D6A85E]/20 border-[#D6A85E]/55 text-[#F0CFA0]'
                  : 'bg-[#10141D] border-[#F4EFE6]/12 text-[#C9C1B4] hover:border-[#D6A85E]/40 hover:text-[#F4EFE6]'
              }`}
            >
              <span>เลือกหมวด</span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-[#D6A85E] transition-transform ${
                  allMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {allMenuOpen && (
              <div className="glass-obsidian absolute right-0 mt-2 w-72 sm:w-80 rounded-2xl p-2 shadow-[0_24px_60px_rgba(0,0,0,0.92)] z-30 animate-fade-up">
                <div className="px-3 py-2 border-b border-[#F4EFE6]/8 flex items-center justify-between">
                  <span className="text-[10px] font-mono-archival uppercase tracking-[0.18em] text-[#D6A85E]">
                    All Shelves ({CATEGORIES.length})
                  </span>
                  <span className="text-[10px] text-[#8F877A]">คลิกเพื่อเลือก</span>
                </div>
                <div className="max-h-80 overflow-y-auto py-1 space-y-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      onCategoryChange('all');
                      setAllMenuOpen(false);
                    }}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-left text-xs transition-colors cursor-pointer ${
                      selectedCategory === 'all'
                        ? 'bg-[#D6A85E]/18 text-[#F5DCAA]'
                        : 'text-[#CFC8BC] hover:bg-[#F4EFE6]/6'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <Library className="w-3.5 h-3.5 text-[#D6A85E]" />
                      <span className="font-medium">ทั้งหมด (All Archives)</span>
                    </span>
                    <span className="font-mono-archival text-[10px] opacity-75">{totalItems}</span>
                  </button>

                  {CATEGORIES.map((cat) => {
                    const count = categoryCounts[cat.id] || 0;
                    const active = selectedCategory === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => {
                          onCategoryChange(cat.id);
                          setAllMenuOpen(false);
                        }}
                        className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-left text-xs transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#D6A85E]/18 text-[#F5DCAA]'
                            : 'text-[#CFC8BC] hover:bg-[#F4EFE6]/6'
                        }`}
                      >
                        <span className="inline-flex items-center gap-2.5 min-w-0">
                          <span style={{ color: cat.accent }} className="shrink-0">
                            <CategoryIcon icon={cat.icon} className="w-3.5 h-3.5" />
                          </span>
                          <span className="truncate">{cat.nameTh}</span>
                        </span>
                        <span className="font-mono-archival text-[10px] opacity-70 shrink-0">
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
          </div>
        </div>
      </div>

      {/* Single Clean Horizontal Shelf Carousel (Both Desktop & Mobile) */}
      <div className="relative group/shelf">
        {/* Left Fade + Arrow (Desktop/Tablet only so it never blocks touch on mobile) */}
        {canScrollLeft && (
          <>
            <div className="hidden md:block pointer-events-none absolute left-0 top-0 bottom-0 w-16 z-10 bg-gradient-to-r from-[#07080B] via-[#07080B]/85 to-transparent" />
            <button
              type="button"
              onClick={() => scrollShelves('left')}
              aria-label="เลื่อนหมวดหมู่ไปทางซ้าย"
              className="hidden md:flex absolute left-1 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-[#0E121B]/95 hover:bg-[#1A2132] border border-[#D6A85E]/45 text-[#F0CFA0] items-center justify-center shadow-[0_4px_20px_rgba(0,0,0,0.9)] transition-all cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          </>
        )}

        <div
          ref={shelfRef}
          onScroll={updateScrollHints}
          className="flex flex-nowrap items-center gap-2 sm:gap-2.5 overflow-x-auto no-scrollbar snap-x py-2 -mx-4 px-4 sm:mx-0 sm:px-1"
        >
          <button
            type="button"
            onClick={() => onCategoryChange('all')}
            className={`shrink-0 snap-start group flex items-center gap-2 sm:gap-2.5 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl sm:rounded-2xl border transition-all cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-gradient-to-br from-[#D6A85E]/22 to-[#D6A85E]/8 border-[#D6A85E]/65 text-[#F7F1E4] shadow-[inset_0_1px_0_rgba(255,244,218,0.28)]'
                : 'bg-[#0F131C]/85 border-[#F4EFE6]/8 text-[#B2AA9E] hover:border-[#D6A85E]/30 hover:text-[#F4EFE6]'
            }`}
          >
            <Library className="w-4 h-4 text-[#D6A85E] shrink-0" />
            <div className="text-left leading-tight">
              <div className="text-xs font-semibold whitespace-nowrap">All Archives</div>
              <div className="text-[10px] opacity-70 whitespace-nowrap">ทั้งหมด</div>
            </div>
            <span className="ml-1 px-2 py-0.5 rounded-full text-[10px] font-mono-archival bg-[#07080B]/70 text-[#E6C285]">
              {totalItems}
            </span>
          </button>

          {CATEGORIES.map((cat) => {
            const count = categoryCounts[cat.id] || 0;
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onCategoryChange(cat.id)}
                title={`${cat.name} — ${cat.subtitle}`}
                className={`shrink-0 snap-start group flex items-center gap-2 sm:gap-2.5 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl sm:rounded-2xl border transition-all cursor-pointer ${
                  active
                    ? 'bg-[#171C28] border-[#D6A85E]/65 text-[#F7F1E4] shadow-[inset_0_1px_0_rgba(255,244,218,0.22)]'
                    : 'bg-[#0F131C]/85 border-[#F4EFE6]/8 text-[#B2AA9E] hover:border-[#D6A85E]/28 hover:text-[#F4EFE6]'
                } ${count === 0 && !active ? 'opacity-55 hover:opacity-90' : ''}`}
              >
                <span
                  className="w-7 h-7 rounded-xl flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: `${cat.accent}1A`,
                    color: cat.accent,
                    border: `1px solid ${cat.accent}35`,
                  }}
                >
                  <CategoryIcon icon={cat.icon} className="w-3.5 h-3.5" />
                </span>
                <div className="text-left leading-tight">
                  <div className="text-xs font-semibold whitespace-nowrap">{cat.name}</div>
                  <div className="text-[10px] opacity-70 whitespace-nowrap">{cat.nameTh}</div>
                </div>
                <span className="ml-1 px-2 py-0.5 rounded-full text-[10px] font-mono-archival bg-[#07080B]/70 text-[#C9C1B4]">
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Right Fade + Arrow */}
        {canScrollRight && (
          <>
            <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-12 sm:w-20 z-10 bg-gradient-to-l from-[#07080B] via-[#07080B]/85 to-transparent" />
            <button
              type="button"
              onClick={() => scrollShelves('right')}
              aria-label="เลื่อนหมวดหมู่ไปทางขวา"
              className="absolute right-0.5 sm:right-1 top-1/2 -translate-y-1/2 z-20 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#0E121B]/95 hover:bg-[#1A2132] border border-[#D6A85E]/45 text-[#F0CFA0] flex items-center justify-center shadow-[0_4px_20px_rgba(0,0,0,0.9)] transition-all cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </>
        )}
      </div>

      {/* Refinement Bar: Platforms + Status + Sort + View */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-1 pb-2 border-b border-[#F4EFE6]/8">
        {/* Platform Pills */}
        <div className="flex flex-nowrap items-center gap-2 overflow-x-auto no-scrollbar py-1.5 -mx-4 px-4 sm:mx-0 sm:px-0">
          {PLATFORMS.map((p) => {
            const active = selectedPlatform === p;
            const meta = p === 'all' ? null : PLATFORM_META[p];

            if (!meta) {
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => onPlatformChange(p)}
                  className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer border backdrop-blur-md ${
                    active
                      ? 'bg-[#D6A85E]/22 text-[#F5DCAA] border-[#D6A85E]/65 shadow-[inset_0_1px_0_rgba(255,244,218,0.28)]'
                      : 'bg-[#10141D]/85 text-[#C4BCB0] border-[#F4EFE6]/12 hover:border-[#D6A85E]/40 hover:text-[#F4EFE6]'
                  }`}
                >
                  <PlatformLogo platform="all" className="w-3.5 h-3.5 text-[#D6A85E]" />
                  <span>ทุกแพลตฟอร์ม</span>
                </button>
              );
            }

            return (
              <button
                key={p}
                type="button"
                onClick={() => onPlatformChange(p)}
                className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer backdrop-blur-md ${
                  active ? 'brightness-110' : 'opacity-80 hover:opacity-100'
                }`}
                style={{
                  color: meta.color,
                  backgroundColor: meta.bg,
                  border: `1px solid ${active ? meta.color : meta.border}`,
                  boxShadow: active ? 'inset 0 1px 0 rgba(255,255,255,0.22)' : undefined,
                }}
              >
                <PlatformLogo platform={p} className="w-3.5 h-3.5 shrink-0" />
                <span>{meta.label}</span>
              </button>
            );
          })}
        </div>

        {/* Right Controls */}
        <div className="flex items-center justify-between sm:justify-end flex-wrap gap-2 shrink-0">
          {/* Status segmented control */}
          <div className="inline-flex items-center p-1 rounded-full bg-[#0E121B] border border-[#F4EFE6]/8 overflow-x-auto no-scrollbar max-w-full">
            {(
              [
                { id: 'all', label: 'ทั้งหมด', icon: null },
                { id: 'unwatched', label: 'ยังไม่ได้ดู', icon: Clock },
                { id: 'favorites', label: 'โปรด', icon: Star },
                { id: 'watched', label: 'ดูแล้ว', icon: CheckCircle2 },
              ] as const
            ).map((opt) => {
              const Icon = opt.icon;
              const active = statusFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onStatusFilterChange(opt.id)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium whitespace-nowrap transition-all cursor-pointer ${
                    active
                      ? 'bg-[#D6A85E]/20 text-[#F0CFA0] border border-[#D6A85E]/35'
                      : 'text-[#9C968B] hover:text-[#F4EFE6] border border-transparent'
                  }`}
                >
                  {Icon && <Icon className="w-3 h-3" />}
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>

          {/* Sort */}
          <div className="relative inline-flex items-center">
            <ArrowDownUp className="w-3.5 h-3.5 text-[#D6A85E] absolute left-3 pointer-events-none" />
            <select
              value={sortMode}
              onChange={(e) => onSortModeChange(e.target.value as SortMode)}
              className="h-8 pl-8 pr-6 py-0 leading-none rounded-full bg-[#0E121B] border border-[#F4EFE6]/10 text-[11px] text-[#D8D1C5] focus:outline-none focus:border-[#D6A85E]/45 cursor-pointer appearance-none"
              aria-label="Sort items"
            >
              <option value="newest">ล่าสุดก่อน</option>
              <option value="oldest">เก่าสุดก่อน</option>
              <option value="title">เรียงตามชื่อเรื่อง</option>
            </select>
          </div>

          {/* View Toggle */}
          <div className="inline-flex items-center p-0.5 rounded-full bg-[#0E121B] border border-[#F4EFE6]/10">
            <button
              type="button"
              onClick={() => onViewModeChange('grid')}
              className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-[#D6A85E]/22 text-[#F0CFA0]'
                  : 'text-[#8D8578] hover:text-[#F4EFE6]'
              }`}
              title="Cinematic Grid View"
              aria-label="Grid View"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onViewModeChange('shelf')}
              className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                viewMode === 'shelf'
                  ? 'bg-[#D6A85E]/22 text-[#F0CFA0]'
                  : 'text-[#8D8578] hover:text-[#F4EFE6]'
              }`}
              title="Editorial Shelf List View"
              aria-label="List View"
            >
              <List className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

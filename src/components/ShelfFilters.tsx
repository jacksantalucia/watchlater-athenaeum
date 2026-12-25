import React from 'react';
import {
  ArrowDownUp,
  CheckCircle2,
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
  return (
    <div className="space-y-5 mb-8">
      {/* Section Header */}
      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="font-mono-archival text-[10px] sm:text-[11px] uppercase tracking-[0.2em] sm:tracking-[0.24em] text-[#D6A85E] truncate">
            Library Shelves · ชั้นหนังสือแยกหมวด
          </p>
          <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#F4EFE6] mt-0.5 sm:mt-1">
            Curated Collections
          </h2>
        </div>
        <span className="font-mono-archival text-[11px] sm:text-xs text-[#9C968B] whitespace-nowrap shrink-0">
          แสดง <strong className="text-[#F4EFE6]">{resultCount}</strong> รายการ
        </span>
      </div>

      {/* Horizontal Shelves Strip */}
      <div className="flex items-center gap-2 sm:gap-2.5 overflow-x-auto no-scrollbar snap-x pb-1 -mx-4 px-4 sm:-mx-1 sm:px-1">
        <button
          type="button"
          onClick={() => onCategoryChange('all')}
          className={`shrink-0 snap-start group flex items-center gap-2 sm:gap-2.5 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl sm:rounded-2xl border transition-all cursor-pointer ${
            selectedCategory === 'all'
              ? 'bg-gradient-to-br from-[#D6A85E]/22 to-[#D6A85E]/8 border-[#D6A85E]/55 text-[#F7F1E4] shadow-[0_0_24px_-10px_rgba(214,168,94,0.55)]'
              : 'bg-[#0F131C]/85 border-[#F4EFE6]/8 text-[#B2AA9E] hover:border-[#D6A85E]/30 hover:text-[#F4EFE6]'
          }`}
        >
          <Library className="w-4 h-4 text-[#D6A85E]" />
          <div className="text-left leading-tight">
            <div className="text-xs font-semibold">All Archives</div>
            <div className="text-[10px] opacity-70">ทั้งหมด</div>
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
              className={`shrink-0 snap-start group flex items-center gap-2 sm:gap-2.5 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl sm:rounded-2xl border transition-all cursor-pointer ${
                active
                  ? 'bg-[#171C28] border-[#D6A85E]/55 text-[#F7F1E4] shadow-[0_0_24px_-10px_rgba(214,168,94,0.45)]'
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

      {/* Refinement Bar: Platforms + Status + Sort + View */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-1 pb-2 border-b border-[#F4EFE6]/8">
        {/* Platform Pills */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5 -mx-4 px-4 sm:mx-0 sm:px-0">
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
                      ? 'bg-[#D6A85E]/22 text-[#F5DCAA] border-[#D6A85E]/60 shadow-[0_0_20px_-6px_rgba(214,168,94,0.55)]'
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
                  active ? 'scale-[1.02]' : 'opacity-80 hover:opacity-100'
                }`}
                style={{
                  color: meta.color,
                  backgroundColor: meta.bg,
                  border: `1px solid ${active ? meta.color : meta.border}`,
                  boxShadow: active ? `0 0 20px -6px ${meta.color}88` : undefined,
                }}
              >
                <PlatformLogo platform={p} className="w-3.5 h-3.5 shrink-0" />
                <span>{meta.label}</span>
              </button>
            );
          })}
        </div>

        {/* Right Controls */}
        <div className="flex items-center justify-between sm:justify-end flex-wrap gap-2">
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
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium transition-all cursor-pointer ${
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

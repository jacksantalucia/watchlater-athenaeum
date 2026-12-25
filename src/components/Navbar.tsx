import React, { useEffect, useRef } from 'react';
import { BookOpen, Plus, Search, SlidersHorizontal, Sparkles, X } from 'lucide-react';
import type { SyncMode } from '../utils/storage';

interface NavbarProps {
  search: string;
  onSearchChange: (val: string) => void;
  totalCount: number;
  unwatchedCount: number;
  syncMode: SyncMode;
  onOpenAdd: () => void;
  onOpenGuide: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  search,
  onSearchChange,
  totalCount,
  unwatchedCount,
  syncMode,
  onOpenAdd,
  onOpenGuide,
}) => {
  const desktopInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        desktopInputRef.current?.focus();
      } else if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        e.preventDefault();
        desktopInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <header className="sticky top-0 z-30 pt-safe border-b border-[#D6A85E]/12 bg-[#07080B]/88 backdrop-blur-xl">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-2.5 md:py-0 md:h-[74px] flex flex-col md:flex-row md:items-center md:justify-between gap-2.5 md:gap-6">
        {/* Top Row: Brand Crest + Mobile Quick Stats/Action */}
        <div className="flex items-center justify-between gap-3">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-2.5 sm:gap-3 shrink-0 group"
          >
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-[#1D2230] to-[#0D1017] border border-[#D6A85E]/35 flex items-center justify-center shadow-[0_0_24px_-6px_rgba(214,168,94,0.45)] group-hover:border-[#F0CFA0]/60 transition-colors">
              <BookOpen className="w-4 h-4 sm:w-5 sm:h-5 text-[#E8C489]" strokeWidth={1.7} />
            </div>
            <div className="leading-none min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-editorial text-[18px] sm:text-[25px] font-semibold tracking-[0.11em] sm:tracking-[0.14em] text-[#F4EFE6]">
                  ATHENAEUM
                </span>
                <span className="hidden xl:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono-archival tracking-wider uppercase bg-[#D6A85E]/12 text-[#E6C285] border border-[#D6A85E]/25">
                  <Sparkles className="w-2.5 h-2.5" />
                  {syncMode === 'local-disk' ? 'Live Sync' : 'Archive'}
                </span>
              </div>
              <p className="text-[8.5px] sm:text-[10px] font-mono-archival tracking-[0.16em] sm:tracking-[0.2em] uppercase text-[#938B7E] mt-0.5 sm:mt-1 truncate">
                Midnight Library
              </p>
            </div>
          </a>

          {/* Mobile compact telemetry + top quick add */}
          <div className="flex md:hidden items-center gap-1.5 shrink-0">
            <span className="whitespace-nowrap px-2.5 py-1 rounded-full bg-[#10141D] border border-[#F4EFE6]/10 text-[11px] text-[#B2AA9E]">
              รอชม <strong className="font-mono-archival text-[#E8C489]">{unwatchedCount}</strong>
            </span>
            <button
              type="button"
              onClick={onOpenAdd}
              className="btn-brass whitespace-nowrap h-8 px-3 rounded-full text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>เพิ่มลิงก์</span>
            </button>
          </div>
        </div>

        {/* Search Bar (Full width row on mobile, centered flex-1 on desktop) */}
        <div className="w-full md:flex-1 md:max-w-xl">
          <div className="relative group">
            <Search className="w-4 h-4 text-[#8D8578] group-focus-within:text-[#E8C489] transition-colors absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={desktopInputRef}
              type="search"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="ค้นหาชื่อคลิป, สรุปเนื้อหา, แท็ก หรือผู้สร้าง..."
              className="w-full h-10 pl-10 pr-11 md:pr-16 rounded-full bg-[#11151E]/95 border border-[#F4EFE6]/10 text-[15px] md:text-sm text-[#F4EFE6] placeholder:text-[#766F65] focus:outline-none focus:border-[#D6A85E]/50 focus:bg-[#151A26] focus:shadow-[0_0_24px_-8px_rgba(214,168,94,0.35)] transition-all"
            />
            {search ? (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-[#9C968B] hover:text-[#F4EFE6] rounded-full transition-colors"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            ) : (
              <kbd className="hidden md:inline-flex items-center gap-0.5 px-2 py-0.5 text-[10px] font-mono-archival text-[#8D8578] bg-[#090B10] border border-[#F4EFE6]/10 rounded-md absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                ⌘K
              </kbd>
            )}
          </div>
        </div>

        {/* Desktop Right Actions */}
        <div className="hidden md:flex items-center gap-3 shrink-0">
          <div className="hidden lg:flex items-center gap-3 px-3.5 py-1.5 rounded-full bg-[#10141D]/80 border border-[#F4EFE6]/8 text-xs">
            <span className="text-[#9C968B]">
              ยังไม่ได้ดู{' '}
              <strong className="font-mono-archival text-[#E8C489]">{unwatchedCount}</strong>
            </span>
            <span className="w-px h-3 bg-[#F4EFE6]/12" />
            <span className="text-[#9C968B]">
              ทั้งหมด <strong className="font-mono-archival text-[#F4EFE6]">{totalCount}</strong>
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenGuide}
            className="h-10 px-3.5 rounded-full bg-[#121620] hover:bg-[#191F2D] border border-[#F4EFE6]/10 hover:border-[#D6A85E]/35 text-[#D5CEC2] text-xs font-medium inline-flex items-center gap-2 transition-all cursor-pointer"
            title="Agent Guide, Sync & Vault Settings"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#D6A85E]" />
            <span>Agent &amp; Vault</span>
          </button>

          <button
            type="button"
            onClick={onOpenAdd}
            className="btn-brass h-10 px-5 rounded-full text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[2.4]" />
            <span>เพิ่มลิงก์</span>
          </button>
        </div>
      </div>
    </header>
  );
};

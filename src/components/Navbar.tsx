import React, { useEffect, useRef } from 'react';
import { Plus, Search, Sparkles, X } from 'lucide-react';
import type { SyncMode } from '../utils/storage';
import { AthenaeumLogo } from './AthenaeumLogo';

interface NavbarProps {
  search: string;
  onSearchChange: (val: string) => void;
  totalCount: number;
  unwatchedCount: number;
  syncMode: SyncMode;
  onOpenAdd: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  search,
  onSearchChange,
  totalCount,
  unwatchedCount,
  syncMode,
  onOpenAdd,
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
            <div className="relative shrink-0">
              <div className="absolute -inset-1 rounded-2xl bg-[#D6A85E]/15 blur-md opacity-60 group-hover:opacity-100 transition-opacity pointer-events-none" />
              <AthenaeumLogo className="relative w-10 h-10 sm:w-11 sm:h-11 drop-shadow-[0_6px_18px_rgba(0,0,0,0.65)] group-hover:scale-[1.03] transition-transform duration-300" />
            </div>
            <div className="leading-none min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-editorial text-[19px] sm:text-[26px] font-semibold tracking-[0.14em] sm:tracking-[0.17em] bg-gradient-to-b from-[#FCF7EC] via-[#F2E6D0] to-[#CFA663] bg-clip-text text-transparent">
                  ATHENAEUM
                </span>
                <span className="hidden xl:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono-archival tracking-wider uppercase bg-[#D6A85E]/12 text-[#E6C285] border border-[#D6A85E]/25">
                  <Sparkles className="w-2.5 h-2.5" />
                  {syncMode === 'supabase-cloud'
                    ? 'Cloud Sync'
                    : syncMode === 'local-disk'
                      ? 'Live Sync'
                      : 'Archive'}
                </span>
              </div>
              <p className="text-[8.5px] sm:text-[10px] font-mono-archival tracking-[0.22em] sm:tracking-[0.26em] uppercase text-[#9E9484] mt-0.5 sm:mt-1 truncate">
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

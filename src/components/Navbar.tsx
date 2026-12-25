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
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
      } else if (e.key === '/' && document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <header className="sticky top-0 z-30 border-b border-[#D6A85E]/12 bg-[#07080B]/82 backdrop-blur-xl">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 h-[74px] flex items-center justify-between gap-3 sm:gap-6">
        {/* Brand Crest */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="flex items-center gap-3 shrink-0 group"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#1D2230] to-[#0D1017] border border-[#D6A85E]/35 flex items-center justify-center shadow-[0_0_24px_-6px_rgba(214,168,94,0.45)] group-hover:border-[#F0CFA0]/60 transition-colors">
            <BookOpen className="w-5 h-5 text-[#E8C489]" strokeWidth={1.7} />
          </div>
          <div className="leading-none">
            <div className="flex items-center gap-2">
              <span className="font-editorial text-[22px] sm:text-[25px] font-semibold tracking-[0.14em] text-[#F4EFE6]">
                ATHENAEUM
              </span>
              <span className="hidden xl:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono-archival tracking-wider uppercase bg-[#D6A85E]/12 text-[#E6C285] border border-[#D6A85E]/25">
                <Sparkles className="w-2.5 h-2.5" />
                {syncMode === 'local-disk' ? 'Live Sync' : 'Archive'}
              </span>
            </div>
            <p className="text-[10px] font-mono-archival tracking-[0.22em] uppercase text-[#938B7E] mt-1 hidden sm:block">
              WatchLater Midnight Library
            </p>
          </div>
        </a>

        {/* Command Search */}
        <div className="flex-1 max-w-xl">
          <div className="relative group">
            <Search className="w-4 h-4 text-[#8D8578] group-focus-within:text-[#E8C489] transition-colors absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={inputRef}
              type="text"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="ค้นหาชื่อคลิป, รายละเอียด, แท็ก หรือผู้สร้าง..."
              className="w-full h-10 pl-10 pr-16 rounded-full bg-[#11151E]/90 border border-[#F4EFE6]/10 text-sm text-[#F4EFE6] placeholder:text-[#766F65] focus:outline-none focus:border-[#D6A85E]/50 focus:bg-[#151A26] focus:shadow-[0_0_24px_-8px_rgba(214,168,94,0.35)] transition-all"
            />
            {search ? (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#9C968B] hover:text-[#F4EFE6] rounded-full transition-colors"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            ) : (
              <kbd className="hidden sm:inline-flex items-center gap-0.5 px-2 py-0.5 text-[10px] font-mono-archival text-[#8D8578] bg-[#090B10] border border-[#F4EFE6]/10 rounded-md absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                ⌘K
              </kbd>
            )}
          </div>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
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
            className="h-10 px-3 sm:px-3.5 rounded-full bg-[#121620] hover:bg-[#191F2D] border border-[#F4EFE6]/10 hover:border-[#D6A85E]/35 text-[#D5CEC2] text-xs font-medium inline-flex items-center gap-2 transition-all cursor-pointer"
            title="Agent Guide, Sync & Vault Settings"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#D6A85E]" />
            <span className="hidden md:inline">Agent & Vault</span>
          </button>

          <button
            type="button"
            onClick={onOpenAdd}
            className="btn-brass h-10 px-4 sm:px-5 rounded-full text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[2.4]" />
            <span>เพิ่มลิงก์</span>
          </button>
        </div>
      </div>
    </header>
  );
};

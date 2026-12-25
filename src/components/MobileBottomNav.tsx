import React from 'react';
import { CheckCircle2, Clock, Home, Plus, Star } from 'lucide-react';
import type { StatusFilter } from './ShelfFilters';

interface MobileBottomNavProps {
  statusFilter: StatusFilter;
  hasActiveCategory: boolean;
  unwatchedCount: number;
  favoritesCount: number;
  onGoHome: () => void;
  onSelectStatus: (status: StatusFilter) => void;
  onOpenAdd: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  statusFilter,
  hasActiveCategory,
  unwatchedCount,
  favoritesCount,
  onGoHome,
  onSelectStatus,
  onOpenAdd,
}) => {
  const isHome = statusFilter === 'all' && !hasActiveCategory;

  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-[#D6A85E]/18 bg-[#090B10]/94 backdrop-blur-2xl pb-safe shadow-[0_-12px_40px_rgba(0,0,0,0.8)]"
    >
      <div className="grid grid-cols-5 items-center max-w-md mx-auto px-2 pt-1.5 pb-1">
        {/* Home / All */}
        <button
          type="button"
          onClick={onGoHome}
          className={`flex flex-col items-center justify-center gap-1 py-1.5 rounded-xl transition-colors cursor-pointer ${
            isHome ? 'text-[#F0CFA0]' : 'text-[#8F877A]'
          }`}
        >
          <Home className="w-5 h-5" strokeWidth={isHome ? 2.2 : 1.7} />
          <span className="text-[10px] font-medium">หน้าแรก</span>
        </button>

        {/* Unwatched */}
        <button
          type="button"
          onClick={() => onSelectStatus('unwatched')}
          className={`relative flex flex-col items-center justify-center gap-1 py-1.5 rounded-xl transition-colors cursor-pointer ${
            statusFilter === 'unwatched' ? 'text-[#F0CFA0]' : 'text-[#8F877A]'
          }`}
        >
          <div className="relative">
            <Clock className="w-5 h-5" strokeWidth={statusFilter === 'unwatched' ? 2.2 : 1.7} />
            {unwatchedCount > 0 && (
              <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-[#D6A85E] text-[#08090C] text-[9px] font-bold font-mono-archival flex items-center justify-center">
                {unwatchedCount > 99 ? '99+' : unwatchedCount}
              </span>
            )}
          </div>
          <span className="text-[10px] font-medium">รอชม</span>
        </button>

        {/* Center Raised Add FAB */}
        <div className="flex items-center justify-center -mt-5">
          <button
            type="button"
            onClick={onOpenAdd}
            aria-label="เพิ่มลิงก์ใหม่"
            className="btn-brass w-13 h-13 rounded-full flex items-center justify-center border-2 border-[#090B10] shadow-[0_8px_28px_rgba(214,168,94,0.55)] cursor-pointer"
          >
            <Plus className="w-6 h-6 stroke-[2.5]" />
          </button>
        </div>

        {/* Favorites */}
        <button
          type="button"
          onClick={() => onSelectStatus('favorites')}
          className={`relative flex flex-col items-center justify-center gap-1 py-1.5 rounded-xl transition-colors cursor-pointer ${
            statusFilter === 'favorites' ? 'text-[#F0CFA0]' : 'text-[#8F877A]'
          }`}
        >
          <div className="relative">
            <Star
              className={`w-5 h-5 ${statusFilter === 'favorites' ? 'fill-current' : ''}`}
              strokeWidth={statusFilter === 'favorites' ? 2.2 : 1.7}
            />
            {favoritesCount > 0 && (
              <span className="absolute -top-1 -right-2 w-1.5 h-1.5 rounded-full bg-[#D6A85E]" />
            )}
          </div>
          <span className="text-[10px] font-medium">โปรด</span>
        </button>

        {/* Watched */}
        <button
          type="button"
          onClick={() => onSelectStatus('watched')}
          className={`flex flex-col items-center justify-center gap-1 py-1.5 rounded-xl transition-colors cursor-pointer ${
            statusFilter === 'watched' ? 'text-emerald-300' : 'text-[#8F877A]'
          }`}
        >
          <CheckCircle2 className="w-5 h-5" strokeWidth={statusFilter === 'watched' ? 2.2 : 1.7} />
          <span className="text-[10px] font-medium">ดูแล้ว</span>
        </button>
      </div>
    </nav>
  );
};

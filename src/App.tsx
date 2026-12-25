import React, { useEffect, useMemo, useState } from 'react';
import { BookMarked, Plus, RotateCcw, Sparkles } from 'lucide-react';
import { AddLinkModal } from './components/AddLinkModal';
import { AgentGuideModal } from './components/AgentGuideModal';
import { CinematicHero } from './components/CinematicHero';
import { DetailModal } from './components/DetailModal';
import { MediaCard } from './components/MediaCard';
import { MobileBottomNav } from './components/MobileBottomNav';
import { Navbar } from './components/Navbar';
import {
  ShelfFilters,
  type SortMode,
  type StatusFilter,
  type ViewMode,
} from './components/ShelfFilters';
import { getCategoryMeta } from './data/categories';
import type { CategoryId, LibraryItem, PlatformId } from './types/library';
import { extractUrlsFromText } from './utils/extractClient';
import {
  loadLibrary,
  normalizeUrlClient,
  persistLibrary,
  recordDeletedId,
  type SyncMode,
} from './utils/storage';

export function App() {
  const [items, setItems] = useState<LibraryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncMode, setSyncMode] = useState<SyncMode>('browser-cloud');

  // Filter & view state
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | 'all'>('all');
  const [selectedPlatform, setSelectedPlatform] = useState<PlatformId | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [sortMode, setSortMode] = useState<SortMode>('newest');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');

  // Modals
  const [activeItem, setActiveItem] = useState<LibraryItem | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [sharedInitial, setSharedInitial] = useState<{ url: string; note: string }>({
    url: '',
    note: '',
  });
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 3200);
  };

  // Load initial library
  useEffect(() => {
    let mounted = true;
    loadLibrary().then(({ items: loaded, syncMode: mode }) => {
      if (!mounted) return;
      setItems(loaded);
      setSyncMode(mode);
      setLoading(false);
    });
    return () => {
      mounted = false;
    };
  }, []);

  // Detect PWA Web Share Target query params (?share_url=...&share_text=...&share_title=... or ?url=...)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const rawUrl = params.get('share_url') || params.get('url') || '';
    const rawText = params.get('share_text') || params.get('text') || '';
    const rawTitle = params.get('share_title') || params.get('title') || '';

    let detectedUrl = rawUrl.trim();
    if (!detectedUrl && rawText) {
      const found = extractUrlsFromText(rawText);
      if (found.length > 0) detectedUrl = found[0];
    }

    if (detectedUrl) {
      const cleanNote = [rawTitle, rawText.replace(detectedUrl, '').trim()]
        .filter(Boolean)
        .join(' — ');
      setSharedInitial({ url: detectedUrl, note: cleanNote });
      setAddOpen(true);
      // Clean URL bar without reloading
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, []);

  const commitItems = (next: LibraryItem[]) => {
    setItems(next);
    void persistLibrary(next, syncMode);
  };

  const handleAddItems = (incoming: LibraryItem[]) => {
    const map = new Map<string, LibraryItem>();
    for (const item of items) {
      map.set(normalizeUrlClient(item.url), item);
    }
    let addedCount = 0;
    for (const item of incoming) {
      const key = normalizeUrlClient(item.url);
      if (!map.has(key)) addedCount++;
      map.set(key, item);
    }
    const next = Array.from(map.values()).sort(
      (a, b) => new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime()
    );
    commitItems(next);
    showToast(
      addedCount > 1
        ? `บันทึกและจัดหมวดหมู่ ${addedCount} รายการเรียบร้อยแล้ว`
        : `บันทึกลงชั้น "${getCategoryMeta(incoming[0].category).nameTh}" เรียบร้อยแล้ว`
    );
  };

  const handleUpdateItem = (updated: LibraryItem) => {
    const next = items.map((it) => (it.id === updated.id ? updated : it));
    commitItems(next);
    setActiveItem((curr) => (curr?.id === updated.id ? updated : curr));
  };

  const handleDeleteItem = (id: string) => {
    recordDeletedId(id);
    const next = items.filter((it) => it.id !== id);
    commitItems(next);
    showToast('ลบรายการออกจากห้องสมุดแล้ว');
  };

  const handleToggleWatched = (item: LibraryItem) => {
    const nextStatus = item.status === 'watched' ? 'unwatched' : 'watched';
    handleUpdateItem({
      ...item,
      status: nextStatus,
      updatedAt: new Date().toISOString(),
    });
    showToast(nextStatus === 'watched' ? 'ทำเครื่องหมายว่าดูจบแล้ว' : 'เปลี่ยนกลับเป็นยังไม่ได้ดู');
  };

  const handleToggleFavorite = (item: LibraryItem) => {
    handleUpdateItem({
      ...item,
      isFavorite: !item.isFavorite,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleClearDemos = () => {
    const demos = items.filter((i) => i.isDemo);
    for (const d of demos) recordDeletedId(d.id);
    const next = items.filter((i) => !i.isDemo);
    commitItems(next);
    showToast(`ล้างรายการตัวอย่าง ${demos.length} รายการเรียบร้อยแล้ว`);
  };

  const handleImportItems = (imported: LibraryItem[]) => {
    const map = new Map<string, LibraryItem>();
    for (const it of items) map.set(normalizeUrlClient(it.url), it);
    for (const it of imported) {
      if (it?.url) map.set(normalizeUrlClient(it.url), it);
    }
    const next = Array.from(map.values()).sort(
      (a, b) => new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime()
    );
    commitItems(next);
    showToast(`ซิงก์ข้อมูลนำเข้า ${imported.length} รายการเรียบร้อยแล้ว`);
  };

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const it of items) {
      counts[it.category] = (counts[it.category] || 0) + 1;
    }
    return counts;
  }, [items]);

  const unwatchedCount = useMemo(
    () => items.filter((i) => i.status !== 'watched').length,
    [items]
  );

  const favoritesCount = useMemo(
    () => items.filter((i) => i.isFavorite).length,
    [items]
  );

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items
      .filter((item) => {
        if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
        if (selectedPlatform !== 'all' && item.platform !== selectedPlatform) return false;
        if (statusFilter === 'unwatched' && item.status === 'watched') return false;
        if (statusFilter === 'watched' && item.status !== 'watched') return false;
        if (statusFilter === 'favorites' && !item.isFavorite) return false;

        if (q) {
          const cat = getCategoryMeta(item.category);
          const haystack = [
            item.title,
            item.summary,
            item.author,
            item.notes || '',
            item.catalogueId,
            cat.name,
            cat.nameTh,
            ...item.tags,
            ...(item.takeaways || []),
          ]
            .join(' ')
            .toLowerCase();
          if (!haystack.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortMode === 'oldest') {
          return new Date(a.addedAt).getTime() - new Date(b.addedAt).getTime();
        }
        if (sortMode === 'title') {
          return a.title.localeCompare(b.title, 'th');
        }
        return new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime();
      });
  }, [items, search, selectedCategory, selectedPlatform, statusFilter, sortMode]);

  const isFiltering =
    Boolean(search.trim()) ||
    selectedCategory !== 'all' ||
    selectedPlatform !== 'all' ||
    statusFilter !== 'all';

  const resetFilters = () => {
    setSearch('');
    setSelectedCategory('all');
    setSelectedPlatform('all');
    setStatusFilter('all');
  };

  return (
    <div id="top" className="min-h-screen cinema-grain flex flex-col">
      <Navbar
        search={search}
        onSearchChange={setSearch}
        totalCount={items.length}
        unwatchedCount={unwatchedCount}
        syncMode={syncMode}
        onOpenAdd={() => {
          setSharedInitial({ url: '', note: '' });
          setAddOpen(true);
        }}
        onOpenGuide={() => setGuideOpen(true)}
      />

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-10 pt-4 sm:pt-8 pb-28 md:pb-20">
        {loading ? (
          <div className="space-y-8 animate-pulse">
            <div className="h-[360px] rounded-[26px] bg-[#10141D] border border-[#F4EFE6]/6" />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((k) => (
                <div
                  key={k}
                  className="h-[360px] rounded-[20px] bg-[#10141D] border border-[#F4EFE6]/6"
                />
              ))}
            </div>
          </div>
        ) : (
          <>
            {/* Cinematic Hero Stage (shown when browsing full library) */}
            {!isFiltering && items.length > 0 && (
              <CinematicHero
                items={items}
                onInspect={setActiveItem}
                onToggleWatched={handleToggleWatched}
                onToggleFavorite={handleToggleFavorite}
              />
            )}

            {/* Library Shelves & Filters */}
            <ShelfFilters
              selectedCategory={selectedCategory}
              onCategoryChange={setSelectedCategory}
              categoryCounts={categoryCounts}
              totalItems={items.length}
              selectedPlatform={selectedPlatform}
              onPlatformChange={setSelectedPlatform}
              statusFilter={statusFilter}
              onStatusFilterChange={setStatusFilter}
              sortMode={sortMode}
              onSortModeChange={setSortMode}
              viewMode={viewMode}
              onViewModeChange={setViewMode}
              resultCount={filteredItems.length}
            />

            {/* Active Shelf Subtitle Banner */}
            {selectedCategory !== 'all' && (
              <div className="mb-6 px-5 py-4 rounded-2xl bg-[#10141D]/85 border border-[#D6A85E]/16 flex flex-wrap items-center justify-between gap-3 animate-fade-up">
                <div>
                  <h3 className="font-editorial text-xl sm:text-2xl font-semibold text-[#F4EFE6]">
                    {getCategoryMeta(selectedCategory).name}{' '}
                    <span className="text-[#D6A85E] font-normal text-base">
                      · {getCategoryMeta(selectedCategory).nameTh}
                    </span>
                  </h3>
                  <p className="text-xs text-[#9C968B] mt-0.5">
                    {getCategoryMeta(selectedCategory).subtitle}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedCategory('all')}
                  className="text-xs text-[#E6C285] hover:underline cursor-pointer"
                >
                  ดูทุกหมวดหมู่
                </button>
              </div>
            )}

            {/* Main Archive Grid / Shelf */}
            {filteredItems.length > 0 ? (
              <section
                className={
                  viewMode === 'grid'
                    ? 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 animate-fade-up'
                    : 'flex flex-col gap-4 animate-fade-up'
                }
              >
                {filteredItems.map((item) => (
                  <MediaCard
                    key={item.id}
                    item={item}
                    viewMode={viewMode}
                    onInspect={setActiveItem}
                    onToggleWatched={handleToggleWatched}
                    onToggleFavorite={handleToggleFavorite}
                    onTagClick={(tag) => setSearch(tag)}
                  />
                ))}
              </section>
            ) : (
              <section className="rounded-[24px] border border-[#D6A85E]/16 bg-[#0E1119]/80 p-12 sm:p-16 text-center space-y-4">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-[#D6A85E]/12 border border-[#D6A85E]/30 flex items-center justify-center text-[#E6C285]">
                  <BookMarked className="w-6 h-6" />
                </div>
                <h3 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#F4EFE6]">
                  {isFiltering
                    ? 'ไม่พบรายการที่ตรงกับตัวกรองนี้'
                    : 'ชั้นหนังสือของคุณยังว่างอยู่'}
                </h3>
                <p className="text-sm text-[#9C968B] max-w-md mx-auto">
                  {isFiltering
                    ? 'ลองเปลี่ยนคำค้นหา ล้างตัวกรอง หรือเพิ่มลิงก์ใหม่เข้าหมวดหมู่นี้ได้เลย'
                    : 'เริ่มวางลิงก์จาก YouTube, TikTok, IG Reels, Facebook หรือเว็บไซต์ในแชท Antigravity หรือกดปุ่มเพิ่มลิงก์ด้านล่างครับ'}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  {isFiltering && (
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="h-10 px-5 rounded-full bg-[#161B28] hover:bg-[#1F2638] border border-[#F4EFE6]/12 text-xs font-medium text-[#F4EFE6] inline-flex items-center gap-2 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5 text-[#D6A85E]" />
                      <span>ล้างตัวกรองทั้งหมด</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setAddOpen(true)}
                    className="btn-brass h-10 px-6 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>เพิ่มลิงก์เข้าคลัง</span>
                  </button>
                </div>
              </section>
            )}
          </>
        )}
      </main>

      {/* Architectural Library Footer */}
      <footer className="border-t border-[#F4EFE6]/8 bg-[#06070A]/80 py-8 pb-28 md:pb-8">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#7E776C]">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-3.5 h-3.5 text-[#D6A85E]" />
            <span className="font-editorial text-base tracking-[0.14em] text-[#C8C0B2]">
              ATHENAEUM
            </span>
            <span className="text-[#4F4A43]">|</span>
            <span>Curated Personal Knowledge Archive</span>
          </div>
          <div className="flex items-center gap-4">
            <span>กด ⌘K หรือ / เพื่อค้นหาทันที</span>
            <button
              type="button"
              onClick={() => setGuideOpen(true)}
              className="text-[#D6A85E] hover:underline cursor-pointer"
            >
              วิธีเชื่อมต่อ Agent & Deploy
            </button>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <DetailModal
        item={activeItem}
        onClose={() => setActiveItem(null)}
        onUpdate={handleUpdateItem}
        onDelete={handleDeleteItem}
      />

      <AddLinkModal
        open={addOpen}
        initialUrl={sharedInitial.url}
        initialNote={sharedInitial.note}
        existingItems={items}
        onClose={() => setAddOpen(false)}
        onAddItems={handleAddItems}
      />

      <AgentGuideModal
        open={guideOpen}
        onClose={() => setGuideOpen(false)}
        items={items}
        syncMode={syncMode}
        onImportItems={handleImportItems}
        onClearDemos={handleClearDemos}
      />

      {/* Mobile Thumb-Friendly Bottom Dock */}
      <MobileBottomNav
        statusFilter={statusFilter}
        hasActiveCategory={selectedCategory !== 'all'}
        unwatchedCount={unwatchedCount}
        favoritesCount={favoritesCount}
        onGoHome={() => {
          resetFilters();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onSelectStatus={(st) => {
          setStatusFilter(st);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenAdd={() => {
          setSharedInitial({ url: '', note: '' });
          setAddOpen(true);
        }}
        onOpenGuide={() => setGuideOpen(true)}
      />

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-24 md:bottom-6 left-4 right-4 sm:left-auto sm:right-6 z-50 px-5 py-3 rounded-2xl bg-[#131824]/95 backdrop-blur-xl border border-[#D6A85E]/45 text-xs sm:text-sm text-[#F5EFE6] shadow-[0_18px_50px_rgba(0,0,0,0.85)] flex items-center gap-2.5 animate-fade-up">
          <Sparkles className="w-4 h-4 text-[#E8C489] shrink-0" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}

export default App;

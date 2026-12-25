import React, { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  Play,
  Sparkles,
  Star,
} from 'lucide-react';
import type { LibraryItem } from '../types/library';
import { getCategoryMeta } from '../data/categories';
import { EditorialCover, PlatformBadge } from './PlatformBadge';

interface CinematicHeroProps {
  items: LibraryItem[];
  onInspect: (item: LibraryItem) => void;
  onToggleWatched: (item: LibraryItem) => void;
  onToggleFavorite: (item: LibraryItem) => void;
}

export const CinematicHero: React.FC<CinematicHeroProps> = ({
  items,
  onInspect,
  onToggleWatched,
  onToggleFavorite,
}) => {
  const [index, setIndex] = useState(0);

  const featuredPool = React.useMemo(() => {
    const featured = items.filter((i) => i.isFeatured && i.status !== 'watched');
    if (featured.length >= 2) return featured.slice(0, 5);
    const unwatched = items.filter((i) => i.status !== 'watched');
    if (unwatched.length > 0) return unwatched.slice(0, 5);
    return items.slice(0, 4);
  }, [items]);

  useEffect(() => {
    if (index >= featuredPool.length) setIndex(0);
  }, [featuredPool.length, index]);

  useEffect(() => {
    if (featuredPool.length <= 1) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % featuredPool.length);
    }, 11000);
    return () => window.clearInterval(timer);
  }, [featuredPool.length]);

  if (featuredPool.length === 0) return null;

  const active = featuredPool[index] || featuredPool[0];
  const cat = getCategoryMeta(active.category);

  const goPrev = () => setIndex((prev) => (prev - 1 + featuredPool.length) % featuredPool.length);
  const goNext = () => setIndex((prev) => (prev + 1) % featuredPool.length);

  return (
    <section className="relative overflow-hidden rounded-[22px] sm:rounded-[26px] border border-[#D6A85E]/18 bg-[#0B0D13] shadow-[0_32px_90px_-30px_rgba(0,0,0,0.95)] mb-7 sm:mb-10 animate-fade-up">
      {/* Ambient Cinematic Backdrop */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {active.thumbnail && (
          <img
            key={active.id}
            src={active.thumbnail}
            alt=""
            aria-hidden="true"
            className="w-full h-full object-cover opacity-30 blur-2xl scale-110 animate-ken-burns transition-opacity duration-700"
          />
        )}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(105deg, rgba(7,8,11,0.96) 0%, rgba(9,11,16,0.88) 48%, rgba(10,13,20,0.68) 100%)',
          }}
        />
        <div
          className="absolute -top-24 left-1/3 w-[520px] h-[320px] rounded-full blur-[120px] opacity-25"
          style={{ backgroundColor: cat.accent }}
        />
      </div>

      {/* Content Grid (Poster-first on mobile, Split Cinema on tablet/desktop) */}
      <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-5 sm:gap-7 lg:gap-10 p-4 sm:p-8 lg:p-10 items-center">
        {/* Left Editorial Column */}
        <div className="order-2 md:order-1 md:col-span-7 flex flex-col gap-3.5 sm:gap-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full text-[10px] sm:text-[11px] font-mono-archival tracking-[0.14em] uppercase bg-[#D6A85E]/14 text-[#F0CFA0] border border-[#D6A85E]/30">
              <Sparkles className="w-3 h-3" />
              Spotlight
            </span>
            <span className="font-mono-archival text-[10px] sm:text-[11px] tracking-[0.18em] text-[#9C968B]">
              {active.catalogueId}
            </span>
            <span className="w-1 h-1 rounded-full bg-[#D6A85E]/45" />
            <span
              className="text-[11px] sm:text-xs font-medium tracking-wide"
              style={{ color: cat.accent }}
            >
              {cat.nameTh}
            </span>
          </div>

          <h1
            onClick={() => onInspect(active)}
            className="font-editorial text-[26px] sm:text-4xl lg:text-[44px] font-semibold leading-[1.18] tracking-[-0.01em] text-[#F7F2E8] hover:text-[#F0CFA0] transition-colors cursor-pointer line-clamp-3"
          >
            {active.title}
          </h1>

          <p className="text-[13px] sm:text-[15px] leading-relaxed text-[#C4BCB0] max-w-2xl line-clamp-2 sm:line-clamp-3">
            {active.summary}
          </p>

          {/* Meta Row */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs text-[#A39B8F]">
            <PlatformBadge platform={active.platform} contentType={active.contentType} />
            <span className="text-[#E6DFD3] font-medium truncate max-w-[160px] sm:max-w-none">
              {active.author}
            </span>
            {active.duration && (
              <>
                <span className="text-[#565149]">•</span>
                <span className="inline-flex items-center gap-1 font-mono-archival text-[11px]">
                  <Clock className="w-3 h-3 text-[#D6A85E]" />
                  {active.duration}
                </span>
              </>
            )}
            {active.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="hidden sm:inline-block px-2.5 py-0.5 rounded-full bg-[#F4EFE6]/6 border border-[#F4EFE6]/10 text-[11px] text-[#BFB8AC]"
              >
                #{tag}
              </span>
            ))}
          </div>

          {/* CTA Bar */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 pt-1">
            <button
              type="button"
              onClick={() => onInspect(active)}
              className="btn-brass whitespace-nowrap flex-1 sm:flex-none h-10 sm:h-11 px-4 sm:px-6 rounded-full text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 sm:gap-2 cursor-pointer"
            >
              {active.embedUrl ? (
                <>
                  <Play className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-current shrink-0" />
                  <span>รับชมเลย</span>
                </>
              ) : (
                <>
                  <Eye className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                  <span>เปิดอ่านสรุป</span>
                </>
              )}
            </button>

            <a
              href={active.url}
              target="_blank"
              rel="noopener noreferrer"
              className="whitespace-nowrap h-10 sm:h-11 px-3.5 sm:px-5 rounded-full bg-[#F4EFE6]/7 hover:bg-[#F4EFE6]/14 border border-[#F4EFE6]/14 hover:border-[#D6A85E]/40 text-xs sm:text-sm font-medium text-[#F4EFE6] inline-flex items-center gap-1.5 transition-all"
            >
              <span>ต้นฉบับ</span>
              <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#D6A85E]" />
            </a>

            <button
              type="button"
              onClick={() => onToggleFavorite(active)}
              className={`h-10 w-10 sm:h-11 sm:w-11 rounded-full border inline-flex items-center justify-center transition-all cursor-pointer ${
                active.isFavorite
                  ? 'bg-[#D6A85E]/20 border-[#D6A85E]/50 text-[#F0CFA0]'
                  : 'bg-[#F4EFE6]/5 border-[#F4EFE6]/12 text-[#A39B8F] hover:text-[#F0CFA0] hover:border-[#D6A85E]/35'
              }`}
              title="รายการโปรด"
            >
              <Star className={`w-4 h-4 ${active.isFavorite ? 'fill-current' : ''}`} />
            </button>

            <button
              type="button"
              onClick={() => onToggleWatched(active)}
              className={`h-10 w-10 sm:h-11 sm:w-11 rounded-full border inline-flex items-center justify-center transition-all cursor-pointer ${
                active.status === 'watched'
                  ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300'
                  : 'bg-[#F4EFE6]/5 border-[#F4EFE6]/12 text-[#A39B8F] hover:text-emerald-300 hover:border-emerald-400/35'
              }`}
              title="ทำเครื่องหมายว่าดูแล้ว"
            >
              <CheckCircle2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Right Cinema Poster Stage */}
        <div className="order-1 md:order-2 md:col-span-5">
          <div
            onClick={() => onInspect(active)}
            className="group relative aspect-[16/10] rounded-2xl overflow-hidden border border-[#D6A85E]/28 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.9)] cursor-pointer"
          >
            <EditorialCover
              src={active.thumbnail}
              title={active.title}
              category={active.category}
              catalogueId={active.catalogueId}
              className="w-full h-full"
              imgClassName="group-hover:scale-105 transition-transform duration-700 ease-out"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#07080B]/85 via-transparent to-[#07080B]/20" />

            {/* Center Play Glass Emblem */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-15 h-15 rounded-full bg-[#0A0C12]/65 backdrop-blur-md border border-[#F0CFA0]/45 flex items-center justify-center text-[#F0CFA0] shadow-[0_0_40px_rgba(214,168,94,0.35)] group-hover:scale-110 group-hover:bg-[#D6A85E] group-hover:text-[#08090C] transition-all duration-300">
                <Play className="w-6 h-6 fill-current translate-x-0.5" />
              </div>
            </div>

            {/* Bottom Key Takeaway Strip */}
            {active.takeaways && active.takeaways.length > 0 && (
              <div className="absolute bottom-3 left-3 right-3 px-3.5 py-2.5 rounded-xl bg-[#090B10]/80 backdrop-blur-md border border-[#F4EFE6]/10">
                <p className="text-[10px] font-mono-archival uppercase tracking-[0.18em] text-[#D6A85E] mb-0.5">
                  Key Highlight
                </p>
                <p className="text-xs text-[#EAE4D8] line-clamp-1">{active.takeaways[0]}</p>
              </div>
            )}
          </div>

          {/* Carousel Switcher Controls */}
          {featuredPool.length > 1 && (
            <div className="flex items-center justify-between mt-4 px-1">
              <div className="flex items-center gap-2">
                {featuredPool.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setIndex(idx)}
                    aria-label={`Spotlight ${idx + 1}`}
                    className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                      idx === index
                        ? 'w-8 bg-[#D6A85E]'
                        : 'w-2 bg-[#F4EFE6]/20 hover:bg-[#F4EFE6]/45'
                    }`}
                  />
                ))}
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={goPrev}
                  className="w-8 h-8 rounded-full bg-[#131722] hover:bg-[#1C2232] border border-[#F4EFE6]/10 flex items-center justify-center text-[#C4BCB0] hover:text-[#F4EFE6] transition-colors cursor-pointer"
                  aria-label="Previous spotlight"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  className="w-8 h-8 rounded-full bg-[#131722] hover:bg-[#1C2232] border border-[#F4EFE6]/10 flex items-center justify-center text-[#C4BCB0] hover:text-[#F4EFE6] transition-colors cursor-pointer"
                  aria-label="Next spotlight"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

import React, { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  BookmarkCheck,
  CheckCircle2,
  ChevronDown,
  Clock,
  Edit3,
  FileText,
  Loader2,
  Play,
  Save,
  Sparkles,
  Star,
  Trash2,
  Wand2,
  X,
} from 'lucide-react';
import { CATEGORIES, getCategoryMeta } from '../data/categories';
import type { CategoryId, LibraryItem, WatchStatus } from '../types/library';
import { extractMetadataSmart } from '../utils/extractClient';
import { EditorialCover, PlatformBadge } from './PlatformBadge';

interface DetailModalProps {
  item: LibraryItem | null;
  onClose: () => void;
  onUpdate: (updated: LibraryItem) => void;
  onDelete: (id: string) => void;
}

export const DetailModal: React.FC<DetailModalProps> = ({
  item,
  onClose,
  onUpdate,
  onDelete,
}) => {
  const [showEmbed, setShowEmbed] = useState(false);
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [summarizing, setSummarizing] = useState(false);
  const [summarizeMsg, setSummarizeMsg] = useState('');
  const [showSource, setShowSource] = useState(false);

  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [detailedSummary, setDetailedSummary] = useState('');
  const [takeawaysText, setTakeawaysText] = useState('');
  const [category, setCategory] = useState<CategoryId>('general-archive');
  const [tagsText, setTagsText] = useState('');
  const [notes, setNotes] = useState('');
  const [thumbnail, setThumbnail] = useState('');

  useEffect(() => {
    if (!item) return;
    setShowEmbed(false);
    setEditing(false);
    setConfirmDelete(false);
    setSummarizing(false);
    setSummarizeMsg('');
    setShowSource(false);
    setTitle(item.title);
    setSummary(item.summary);
    setDetailedSummary(item.detailedSummary || '');
    setTakeawaysText((item.takeaways || []).join('\n'));
    setCategory(item.category);
    setTagsText(item.tags.join(', '));
    setNotes(item.notes || '');
    setThumbnail(item.thumbnail || '');
  }, [item]);

  useEffect(() => {
    if (!item) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [item, onClose]);

  if (!item) return null;

  const cat = getCategoryMeta(item.category);

  const handleSaveEdit = () => {
    const cleanTags = tagsText
      .split(',')
      .map((t) => t.trim().replace(/^#/, ''))
      .filter(Boolean);

    const cleanTakeaways = takeawaysText
      .split('\n')
      .map((l) => l.replace(/^[-•*]\s*/, '').trim())
      .filter(Boolean);

    onUpdate({
      ...item,
      title: title.trim() || item.title,
      summary: summary.trim() || item.summary,
      detailedSummary: detailedSummary.trim(),
      takeaways: cleanTakeaways,
      category,
      tags: cleanTags,
      notes: notes.trim(),
      thumbnail: thumbnail.trim(),
      updatedAt: new Date().toISOString(),
    });
    setEditing(false);
  };

  const handleAutoSummarize = async () => {
    setSummarizing(true);
    setSummarizeMsg('');
    try {
      const meta = await extractMetadataSmart(item.url, item.notes || '');
      const nextDetailed = meta.detailedSummary || item.detailedSummary || '';
      const nextTakeaways = meta.takeaways && meta.takeaways.length > 0 ? meta.takeaways : item.takeaways || [];
      const nextSummary = meta.summary && meta.summary.length > 25 ? meta.summary : item.summary;

      const updated: LibraryItem = {
        ...item,
        summary: nextSummary,
        detailedSummary: nextDetailed,
        sourceContent: meta.sourceContent || item.sourceContent,
        takeaways: nextTakeaways,
        duration: meta.duration || item.duration,
        updatedAt: new Date().toISOString(),
      };
      onUpdate(updated);
      setSummary(updated.summary);
      setDetailedSummary(updated.detailedSummary || '');
      setTakeawaysText((updated.takeaways || []).join('\n'));
      setSummarizeMsg(
        meta.aiPowered
          ? 'วิเคราะห์และสรุปเนื้อหาด้วย Gemini AI เรียบร้อยแล้ว'
          : meta.sourceContent
            ? 'ดึงข้อความต้นฉบับมาแล้ว (เพิ่ม GEMINI_API_KEY ใน Vercel เพื่อเปิดให้ AI สรุปเป็นภาษาไทยอัตโนมัติ)'
            : 'อัปเดตข้อมูลแล้ว (หากโพสต์ถูกล็อกหรือยังไม่ได้ใส่ GEMINI_API_KEY สามารถกดแก้ไขเพื่อเขียนสรุปเพิ่มเองได้ครับ)'
      );
    } catch {
      setSummarizeMsg('ไม่สามารถดึงข้อมูลจากลิงก์นี้ได้ ลองกดแก้ไขเพื่อเขียนสรุปเนื้อหาด้วยตัวเองครับ');
    } finally {
      setSummarizing(false);
    }
  };

  const setStatus = (status: WatchStatus) => {
    onUpdate({
      ...item,
      status,
      updatedAt: new Date().toISOString(),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6 bg-[#040507]/85 backdrop-blur-xl animate-fade-up"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="glass-obsidian relative w-full max-w-4xl max-h-[94dvh] sm:max-h-[92vh] overflow-y-auto rounded-t-[26px] sm:rounded-[24px] pb-safe shadow-[0_32px_100px_rgba(0,0,0,0.95)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile sheet drag handle */}
        <div className="sm:hidden flex justify-center pt-2.5 pb-1 bg-[#0B0D13]/95">
          <span className="w-10 h-1 rounded-full bg-[#F4EFE6]/20" />
        </div>
        {/* Top Floating Close Bar */}
        <div className="sticky top-0 z-20 flex items-center justify-between gap-2 px-4 sm:px-7 py-3.5 sm:py-4 bg-[#0B0D13]/92 backdrop-blur-xl border-b border-[#F4EFE6]/8">
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-mono-archival text-[11px] sm:text-xs tracking-[0.16em] text-[#D6A85E] whitespace-nowrap shrink-0">
              {item.catalogueId}
            </span>
            <span className="w-1 h-1 rounded-full bg-[#F4EFE6]/25 shrink-0" />
            <span className="text-[11px] sm:text-xs font-medium truncate" style={{ color: cat.accent }}>
              {cat.nameTh}
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                onUpdate({
                  ...item,
                  isFavorite: !item.isFavorite,
                  updatedAt: new Date().toISOString(),
                })
              }
              className={`h-8 px-2.5 sm:px-3 rounded-full border text-xs inline-flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer ${
                item.isFavorite
                  ? 'bg-[#D6A85E]/20 border-[#D6A85E]/50 text-[#F0CFA0]'
                  : 'bg-[#141824] border-[#F4EFE6]/10 text-[#B2AA9E] hover:text-[#F0CFA0]'
              }`}
            >
              <Star className={`w-3.5 h-3.5 ${item.isFavorite ? 'fill-current' : ''}`} />
              <span className="hidden sm:inline">โปรด</span>
            </button>

            <button
              type="button"
              onClick={() => setEditing((v) => !v)}
              className={`h-8 px-3 rounded-full border text-xs inline-flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer ${
                editing
                  ? 'bg-[#D6A85E] text-[#08090C] border-[#D6A85E] font-semibold'
                  : 'bg-[#141824] border-[#F4EFE6]/10 text-[#D8D1C5] hover:border-[#D6A85E]/40'
              }`}
            >
              <Edit3 className="w-3.5 h-3.5 shrink-0" />
              <span className="sm:hidden">{editing ? 'กำลังแก้' : 'แก้ไข'}</span>
              <span className="hidden sm:inline">{editing ? 'กำลังแก้ไข' : 'แก้ไข / เขียนสรุป'}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-[#141824] hover:bg-[#1E2434] border border-[#F4EFE6]/10 flex items-center justify-center text-[#C4BCB0] hover:text-[#F4EFE6] cursor-pointer"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Media Theater Stage */}
        <div className="relative aspect-[16/9] max-h-[400px] w-full bg-[#06070A] overflow-hidden border-b border-[#F4EFE6]/8">
          {showEmbed && item.embedUrl ? (
            <iframe
              src={`${item.embedUrl}?autoplay=1`}
              title={item.title}
              className="w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <>
              <EditorialCover
                src={item.thumbnail}
                title={item.title}
                category={item.category}
                catalogueId={item.catalogueId}
                className="w-full h-full"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0A0C12] via-[#0A0C12]/25 to-transparent" />
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-4">
                {item.embedUrl ? (
                  <button
                    type="button"
                    onClick={() => setShowEmbed(true)}
                    className="btn-brass h-13 px-7 rounded-full text-sm font-semibold inline-flex items-center gap-2.5 cursor-pointer"
                  >
                    <Play className="w-5 h-5 fill-current" />
                    <span>เล่นวิดีโอในห้องสมุด</span>
                  </button>
                ) : (
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-brass h-13 px-7 rounded-full text-sm font-semibold inline-flex items-center gap-2.5"
                  >
                    <span>เปิดดูบน {item.domain || item.platform}</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                )}
              </div>
              <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between">
                <PlatformBadge platform={item.platform} contentType={item.contentType} />
                {item.duration && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#07080B]/80 border border-[#F4EFE6]/12 text-xs font-mono-archival text-[#F4EFE6]">
                    <Clock className="w-3 h-3 text-[#D6A85E]" />
                    {item.duration}
                  </span>
                )}
              </div>
            </>
          )}
        </div>

        {/* Content Body */}
        <div className="p-6 sm:p-8 space-y-6">
          {editing ? (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#D6A85E] mb-1.5">ชื่อเรื่อง</label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#0D1018] border border-[#F4EFE6]/14 text-sm text-[#F4EFE6] focus:outline-none focus:border-[#D6A85E]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#D6A85E] mb-1.5">หมวดหมู่ (ชั้นหนังสือ)</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as CategoryId)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0D1018] border border-[#F4EFE6]/14 text-sm text-[#F4EFE6] focus:outline-none focus:border-[#D6A85E]"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} — {c.nameTh}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#D6A85E] mb-1.5">แท็ก (คั่นด้วยจุลภาค)</label>
                  <input
                    value={tagsText}
                    onChange={(e) => setTagsText(e.target.value)}
                    placeholder="AI, Design, Tutorial"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#0D1018] border border-[#F4EFE6]/14 text-sm text-[#F4EFE6] focus:outline-none focus:border-[#D6A85E]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#D6A85E] mb-1.5">
                  คำอธิบายสั้นบนการ์ด (รายละเอียดเบื้องต้น 1–2 ประโยค)
                </label>
                <textarea
                  rows={2}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#0D1018] border border-[#F4EFE6]/14 text-sm text-[#F4EFE6] focus:outline-none focus:border-[#D6A85E]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-medium text-[#E6C285]">
                    สรุปเนื้อหาในวิดีโอ / โพสต์ (Content Breakdown)
                  </label>
                  <button
                    type="button"
                    disabled={summarizing}
                    onClick={() => void handleAutoSummarize()}
                    className="text-[11px] text-[#E6C285] hover:text-[#F5DCAA] inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                  >
                    {summarizing ? <Loader2 className="w-3 h-3 animate-spin" /> : <Wand2 className="w-3 h-3" />}
                    <span>ดึงเนื้อหาและสรุปอัตโนมัติ</span>
                  </button>
                </div>
                <textarea
                  rows={6}
                  value={detailedSummary}
                  onChange={(e) => setDetailedSummary(e.target.value)}
                  placeholder="เขียนสรุปเนื้อหาหลัก ขั้นตอนสำคัญ หรือแนวคิดที่ได้จากคลิปหรือโพสต์นี้..."
                  className="w-full px-4 py-3 rounded-xl bg-[#0D1018] border border-[#D6A85E]/30 text-sm leading-relaxed text-[#F4EFE6] focus:outline-none focus:border-[#D6A85E]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#D6A85E] mb-1.5">
                  ประเด็นสำคัญ / Key Takeaways (ขึ้นบรรทัดใหม่ 1 ข้อต่อ 1 บรรทัด)
                </label>
                <textarea
                  rows={4}
                  value={takeawaysText}
                  onChange={(e) => setTakeawaysText(e.target.value)}
                  placeholder={'ประเด็นสำคัญข้อที่ 1\nประเด็นสำคัญข้อที่ 2\nสิ่งที่นำไปประยุกต์ใช้ได้จริง'}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#0D1018] border border-[#F4EFE6]/14 text-sm text-[#F4EFE6] focus:outline-none focus:border-[#D6A85E]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#D6A85E] mb-1.5">โน้ตส่วนตัว</label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="บันทึกเหตุผลที่เก็บไว้ หรือไอเดียต่อยอด..."
                    className="w-full px-4 py-2.5 rounded-xl bg-[#0D1018] border border-[#F4EFE6]/14 text-sm text-[#F4EFE6] focus:outline-none focus:border-[#D6A85E]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#D6A85E] mb-1.5">ลิงก์รูปหน้าปก (Cover URL)</label>
                  <input
                    value={thumbnail}
                    onChange={(e) => setThumbnail(e.target.value)}
                    placeholder="https://... หรือ /covers/..."
                    className="w-full px-4 py-2.5 rounded-xl bg-[#0D1018] border border-[#F4EFE6]/14 text-xs font-mono-archival text-[#D5CEC2] focus:outline-none focus:border-[#D6A85E]"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="px-4 py-2 rounded-full text-xs text-[#B2AA9E] hover:text-[#F4EFE6] cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="button"
                  onClick={handleSaveEdit}
                  className="btn-brass px-5 py-2.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>บันทึกการแก้ไข</span>
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="space-y-3">
                <h2 className="font-editorial text-2xl sm:text-3xl font-semibold leading-snug text-[#F7F2E8]">
                  {item.title}
                </h2>
                <div className="flex flex-wrap items-center gap-3 text-xs text-[#A39B8F]">
                  <span>
                    ผู้สร้าง / แหล่งที่มา:{' '}
                    <strong className="text-[#F4EFE6]">{item.author}</strong>
                  </span>
                  <span>•</span>
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#E6C285] hover:underline break-all"
                  >
                    <span>เปิดลิงก์ต้นฉบับ</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </div>
                <p className="text-sm sm:text-[15px] leading-relaxed text-[#CFC8BC] pt-1">
                  {item.summary}
                </p>
              </div>

              {/* Detailed Content Summary Reading Card */}
              <div className="rounded-2xl bg-gradient-to-b from-[#131825]/95 to-[#0D111A]/95 border border-[#D6A85E]/22 p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#F4EFE6]/8">
                  <div className="flex items-center gap-2 text-xs font-mono-archival uppercase tracking-[0.18em] text-[#F0CFA0]">
                    <FileText className="w-4 h-4 text-[#D6A85E]" />
                    <span>สรุปเนื้อหาในวิดีโอ / โพสต์</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={summarizing}
                      onClick={() => void handleAutoSummarize()}
                      className="px-3 py-1.5 rounded-full bg-[#D6A85E]/14 hover:bg-[#D6A85E]/24 disabled:opacity-50 border border-[#D6A85E]/35 text-[11px] font-medium text-[#F0CFA0] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      {summarizing ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        <Wand2 className="w-3 h-3" />
                      )}
                      <span>{summarizing ? 'กำลังดึงและสรุป...' : 'ดึง & สรุปอัตโนมัติ'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditing(true)}
                      className="px-3 py-1.5 rounded-full bg-[#F4EFE6]/6 hover:bg-[#F4EFE6]/12 border border-[#F4EFE6]/12 text-[11px] text-[#D5CEC2] inline-flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <Edit3 className="w-3 h-3" />
                      <span>เขียนเพิ่ม</span>
                    </button>
                  </div>
                </div>

                {summarizeMsg && (
                  <p className="text-xs text-[#E6C285] bg-[#D6A85E]/10 border border-[#D6A85E]/25 rounded-xl px-3.5 py-2">
                    {summarizeMsg}
                  </p>
                )}

                {item.detailedSummary ? (
                  <div className="text-sm sm:text-[15px] leading-[1.85] text-[#E6E0D5] whitespace-pre-line">
                    {item.detailedSummary}
                  </div>
                ) : (
                  <div className="py-4 text-center space-y-2">
                    <p className="text-xs text-[#9C968B]">
                      ยังไม่มีบทสรุปเนื้อหาอย่างละเอียดสำหรับรายการนี้
                    </p>
                    <button
                      type="button"
                      onClick={() => setEditing(true)}
                      className="text-xs text-[#E6C285] hover:underline cursor-pointer"
                    >
                      + กดเพื่อเขียนสรุปเนื้อหา หรือกด &ldquo;ดึง &amp; สรุปอัตโนมัติ&rdquo; ด้านบน
                    </button>
                  </div>
                )}

                {/* Collapsible extracted source/transcript excerpt if present */}
                {item.sourceContent && (
                  <div className="pt-2 border-t border-[#F4EFE6]/8">
                    <button
                      type="button"
                      onClick={() => setShowSource((v) => !v)}
                      className="inline-flex items-center gap-1.5 text-[11px] font-mono-archival text-[#9C968B] hover:text-[#E6C285] transition-colors cursor-pointer"
                    >
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform ${showSource ? 'rotate-180' : ''}`}
                      />
                      <span>{showSource ? 'ซ่อนเนื้อหาต้นฉบับ / Transcript' : 'ดูเนื้อหาต้นฉบับ / Transcript ที่ดึงได้'}</span>
                    </button>
                    {showSource && (
                      <div className="mt-2.5 p-3.5 rounded-xl bg-[#080A0F] border border-[#F4EFE6]/8 max-h-48 overflow-y-auto text-xs leading-relaxed text-[#A39B8F] whitespace-pre-line font-mono-archival">
                        {item.sourceContent}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Key Takeaways */}
              {item.takeaways && item.takeaways.length > 0 && (
                <div className="rounded-2xl bg-[#111520]/90 border border-[#D6A85E]/16 p-5 space-y-2.5">
                  <div className="flex items-center gap-2 text-xs font-mono-archival uppercase tracking-[0.18em] text-[#E6C285]">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Key Takeaways · ประเด็นสำคัญ</span>
                  </div>
                  <ul className="space-y-2">
                    {item.takeaways.map((point, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-sm text-[#DED7CB]">
                        <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#D6A85E] shrink-0" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Personal Notes */}
              {item.notes && (
                <div className="rounded-2xl bg-[#0D1018] border border-[#F4EFE6]/8 p-4">
                  <div className="text-[11px] font-mono-archival uppercase tracking-[0.16em] text-[#9C968B] mb-1">
                    Curator&apos;s Note · โน้ตส่วนตัว
                  </div>
                  <p className="text-sm text-[#D5CEC2] italic">&ldquo;{item.notes}&rdquo;</p>
                </div>
              )}

              {/* Tags */}
              {item.tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {item.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-3 py-1 rounded-full bg-[#F4EFE6]/6 border border-[#F4EFE6]/10 text-xs text-[#C7C0B4]"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}

              {/* Bottom Controls: Watch Status + Delete */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-5 border-t border-[#F4EFE6]/10">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs text-[#9C968B] mr-1">สถานะการดู:</span>
                  {(
                    [
                      { id: 'unwatched', label: 'ยังไม่ได้ดู', icon: Clock },
                      { id: 'watching', label: 'กำลังดู', icon: BookmarkCheck },
                      { id: 'watched', label: 'ดูจบแล้ว', icon: CheckCircle2 },
                    ] as const
                  ).map((st) => {
                    const Icon = st.icon;
                    const active = item.status === st.id;
                    return (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => setStatus(st.id)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-medium inline-flex items-center gap-1.5 border transition-all cursor-pointer ${
                          active
                            ? st.id === 'watched'
                              ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300'
                              : 'bg-[#D6A85E]/22 border-[#D6A85E]/55 text-[#F0CFA0]'
                            : 'bg-[#121620] border-[#F4EFE6]/10 text-[#A39B8F] hover:text-[#F4EFE6]'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{st.label}</span>
                      </button>
                    );
                  })}
                </div>

                {confirmDelete ? (
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-rose-300">ยืนยันการลบ?</span>
                    <button
                      type="button"
                      onClick={() => {
                        onDelete(item.id);
                        onClose();
                      }}
                      className="px-3 py-1.5 rounded-full bg-rose-500/25 border border-rose-400/50 text-xs text-rose-200 hover:bg-rose-500/35 cursor-pointer"
                    >
                      ลบรายการ
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="px-2.5 py-1.5 text-xs text-[#9C968B] hover:text-[#F4EFE6] cursor-pointer"
                    >
                      ยกเลิก
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs text-[#8D8578] hover:text-rose-300 hover:bg-rose-500/10 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>ลบออกจากคลัง</span>
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

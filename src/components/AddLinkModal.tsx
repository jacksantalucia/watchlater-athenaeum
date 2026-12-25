import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  FileText,
  ImagePlus,
  Layers,
  Link2,
  Loader2,
  Plus,
  Sparkles,
  Trash2,
  Wand2,
  X,
} from 'lucide-react';
import { CATEGORIES } from '../data/categories';
import type { CategoryId, ExtractedMetadata, LibraryItem } from '../types/library';
import {
  compressImageFileToDataUrl,
  extractMetadataSmart,
  extractUrlsFromText,
} from '../utils/extractClient';
import { createItemId, generateNextCatalogueId, normalizeUrlClient } from '../utils/storage';
import { EditorialCover, PlatformBadge } from './PlatformBadge';

interface AddLinkModalProps {
  open: boolean;
  initialUrl?: string;
  initialNote?: string;
  existingItems: LibraryItem[];
  onClose: () => void;
  onAddItems: (newItems: LibraryItem[]) => void;
}

export const AddLinkModal: React.FC<AddLinkModalProps> = ({
  open,
  initialUrl = '',
  initialNote = '',
  existingItems,
  onClose,
  onAddItems,
}) => {
  const [mode, setMode] = useState<'single' | 'batch'>('single');
  const [urlInput, setUrlInput] = useState(initialUrl);
  const [noteInput, setNoteInput] = useState(initialNote);
  const [screenshotDataUrl, setScreenshotDataUrl] = useState('');
  const [batchText, setBatchText] = useState('');
  const screenshotInputRef = useRef<HTMLInputElement>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [preview, setPreview] = useState<ExtractedMetadata | null>(null);

  // Editable preview fields
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [detailedSummary, setDetailedSummary] = useState('');
  const [takeawaysText, setTakeawaysText] = useState('');
  const [category, setCategory] = useState<CategoryId>('general-archive');
  const [tagsText, setTagsText] = useState('');
  const [author, setAuthor] = useState('');
  const [thumbnail, setThumbnail] = useState('');

  // Batch progress
  const [batchProgress, setBatchProgress] = useState<{ done: number; total: number } | null>(null);

  useEffect(() => {
    if (open) {
      setError('');
      if (initialUrl) {
        setMode('single');
        setUrlInput(initialUrl);
        setNoteInput(initialNote);
        void handleFetchPreview(initialUrl, initialNote);
      }
    } else {
      setPreview(null);
      setUrlInput('');
      setNoteInput('');
      setScreenshotDataUrl('');
      setDetailedSummary('');
      setTakeawaysText('');
      setBatchText('');
      setBatchProgress(null);
      setError('');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initialUrl, initialNote]);

  if (!open) return null;

  async function handleSelectScreenshot(file: File | null | undefined) {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('กรุณาเลือกไฟล์รูปภาพ (JPG, PNG, WebP)');
      return;
    }
    setError('');
    try {
      const compressed = await compressImageFileToDataUrl(file);
      setScreenshotDataUrl(compressed);
      // If a URL is already pasted, automatically analyze with the screenshot right away!
      if (urlInput.trim()) {
        void handleFetchPreview(urlInput, noteInput, compressed);
      }
    } catch (err: any) {
      setError(err?.message || 'ไม่สามารถอ่านรูปภาพนี้ได้');
    }
  }

  async function handleFetchPreview(
    targetUrl = urlInput,
    targetNote = noteInput,
    targetScreenshot = screenshotDataUrl
  ) {
    const raw = targetUrl.trim();
    if (!raw) {
      setError('กรุณาวางลิงก์จาก YouTube, TikTok, IG, Facebook, Threads, X หรือเว็บไซต์ก่อนครับ');
      return;
    }

    // Extract clean URL even if mobile share copied extra caption text around the link
    const foundUrls = extractUrlsFromText(raw);
    const clean = foundUrls[0] || raw;
    const extraCaption = foundUrls[0] ? raw.replace(foundUrls[0], '').trim() : '';
    const mergedNote = [targetNote.trim(), extraCaption].filter(Boolean).join(' — ');
    if (foundUrls[0] && foundUrls[0] !== raw) {
      setUrlInput(foundUrls[0]);
      if (extraCaption && !targetNote.trim()) setNoteInput(extraCaption);
    }

    setError('');
    setLoading(true);
    try {
      const data = await extractMetadataSmart(clean, mergedNote, targetScreenshot);
      setPreview(data);
      setTitle(data.title);
      setSummary(data.summary);
      setDetailedSummary(data.detailedSummary || '');
      setTakeawaysText((data.takeaways || []).join('\n'));
      setCategory(data.category);
      setTagsText(data.tags.join(', '));
      setAuthor(data.author);
      setThumbnail(data.thumbnail || '');
    } catch (err: any) {
      setError(err?.message || 'ไม่สามารถดึงข้อมูลลิงก์นี้ได้ ลองตรวจสอบรูปแบบ URL อีกครั้ง');
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmitSingle(e: React.FormEvent) {
    e.preventDefault();
    if (!urlInput.trim()) return;

    let meta = preview;
    if (!meta) {
      setLoading(true);
      try {
        meta = await extractMetadataSmart(urlInput.trim(), noteInput.trim(), screenshotDataUrl);
      } catch (err: any) {
        setError(err?.message || 'ดึงข้อมูลไม่สำเร็จ');
        setLoading(false);
        return;
      }
      setLoading(false);
    }

    const finalTags = (preview ? tagsText : meta.tags.join(','))
      .split(',')
      .map((t) => t.trim().replace(/^#/, ''))
      .filter(Boolean);

    const finalTakeaways = (preview ? takeawaysText : (meta.takeaways || []).join('\n'))
      .split('\n')
      .map((l) => l.replace(/^[-•*]\s*/, '').trim())
      .filter(Boolean);

    const newItem: LibraryItem = {
      id: createItemId(),
      catalogueId: generateNextCatalogueId(existingItems),
      url: normalizeUrlClient(meta.url),
      platform: meta.platform,
      contentType: meta.contentType,
      domain: meta.domain,
      title: (preview ? title : meta.title).trim() || meta.title,
      summary: (preview ? summary : meta.summary).trim() || meta.summary,
      detailedSummary: (preview ? detailedSummary : meta.detailedSummary || '').trim(),
      sourceContent: meta.sourceContent || '',
      author: (preview ? author : meta.author).trim() || meta.domain,
      thumbnail: (preview ? thumbnail : meta.thumbnail).trim(),
      embedUrl: meta.embedUrl,
      duration: meta.duration || '',
      category: preview ? category : meta.category,
      tags: finalTags.length > 0 ? finalTags : meta.tags,
      takeaways: finalTakeaways,
      notes: noteInput.trim(),
      status: 'unwatched',
      isFavorite: false,
      addedAt: new Date().toISOString(),
      addedVia: initialUrl ? 'share' : 'web',
    };

    onAddItems([newItem]);
    onClose();
  }

  async function handleSubmitBatch(e: React.FormEvent) {
    e.preventDefault();
    const urls = extractUrlsFromText(batchText);
    if (urls.length === 0) {
      setError('ไม่พบ URL ในข้อความที่วาง กรุณาวางลิงก์ที่ขึ้นต้นด้วย http:// หรือ https://');
      return;
    }
    setError('');
    setLoading(true);
    setBatchProgress({ done: 0, total: urls.length });

    const created: LibraryItem[] = [];
    const runningPool = [...existingItems];

    for (let i = 0; i < urls.length; i++) {
      try {
        const meta = await extractMetadataSmart(urls[i]);
        const item: LibraryItem = {
          id: createItemId(),
          catalogueId: generateNextCatalogueId(runningPool),
          url: normalizeUrlClient(meta.url),
          platform: meta.platform,
          contentType: meta.contentType,
          domain: meta.domain,
          title: meta.title,
          summary: meta.summary,
          detailedSummary: meta.detailedSummary || '',
          sourceContent: meta.sourceContent || '',
          author: meta.author,
          thumbnail: meta.thumbnail,
          embedUrl: meta.embedUrl,
          duration: meta.duration || '',
          category: meta.category,
          tags: meta.tags,
          takeaways: meta.takeaways || [],
          notes: '',
          status: 'unwatched',
          isFavorite: false,
          addedAt: new Date(Date.now() + i * 10).toISOString(),
          addedVia: 'web',
        };
        created.push(item);
        runningPool.unshift(item);
      } catch {
        // skip invalid
      }
      setBatchProgress({ done: i + 1, total: urls.length });
    }

    setLoading(false);
    if (created.length > 0) {
      onAddItems(created);
      onClose();
    } else {
      setError('ไม่สามารถเพิ่มลิงก์ใดๆ ได้');
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6 bg-[#040507]/85 backdrop-blur-xl animate-fade-up"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="glass-obsidian relative w-full max-w-2xl max-h-[94dvh] sm:max-h-[92vh] overflow-y-auto rounded-t-[26px] sm:rounded-[24px] pb-safe shadow-[0_32px_100px_rgba(0,0,0,0.95)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile sheet drag handle */}
        <div className="sm:hidden flex justify-center pt-2.5 pb-1">
          <span className="w-10 h-1 rounded-full bg-[#F4EFE6]/20" />
        </div>
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-[#F4EFE6]/10">
          <div>
            <p className="font-mono-archival text-[10px] uppercase tracking-[0.22em] text-[#D6A85E]">
              Archive New Volume
            </p>
            <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#F7F2E8]">
              เพิ่มลิงก์เข้าห้องสมุดความรู้
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-9 h-9 rounded-full bg-[#141824] hover:bg-[#1E2434] border border-[#F4EFE6]/10 flex items-center justify-center text-[#C4BCB0] hover:text-[#F4EFE6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mode Tabs */}
        <div className="px-5 sm:px-6 pt-4 sm:pt-5 flex items-center gap-2 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => setMode('single')}
            className={`px-4 py-2 rounded-full text-xs font-medium inline-flex items-center gap-1.5 border transition-all cursor-pointer ${
              mode === 'single'
                ? 'bg-[#D6A85E]/20 border-[#D6A85E]/50 text-[#F0CFA0]'
                : 'bg-[#10141E] border-[#F4EFE6]/10 text-[#9C968B] hover:text-[#F4EFE6]'
            }`}
          >
            <Link2 className="w-3.5 h-3.5" />
            <span>วางทีละลิงก์ (ดึงปก + สรุปเนื้อหา + แยกหมวด)</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('batch')}
            className={`px-4 py-2 rounded-full text-xs font-medium inline-flex items-center gap-1.5 border transition-all cursor-pointer ${
              mode === 'batch'
                ? 'bg-[#D6A85E]/20 border-[#D6A85E]/50 text-[#F0CFA0]'
                : 'bg-[#10141E] border-[#F4EFE6]/10 text-[#9C968B] hover:text-[#F4EFE6]'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>วางหลายลิงก์พร้อมกัน</span>
          </button>
        </div>

        {error && (
          <div className="mx-6 mt-4 p-3.5 rounded-xl bg-rose-500/12 border border-rose-400/30 flex items-center gap-2.5 text-xs text-rose-200">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {mode === 'single' ? (
          <form onSubmit={handleSubmitSingle} className="p-6 space-y-5">
            {/* URL Input + Smart Analyze */}
            <div className="space-y-2">
              <label className="block text-xs font-medium text-[#D5CEC2]">
                วางลิงก์ (YouTube, Shorts, TikTok, IG, Facebook, Threads, X หรือเว็บไซต์)
              </label>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <input
                  type="text"
                  inputMode="url"
                  required
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  onPaste={(e) => {
                    const pasted = e.clipboardData.getData('text').trim();
                    const found = extractUrlsFromText(pasted);
                    if (found.length > 0) {
                      setTimeout(() => void handleFetchPreview(pasted, noteInput), 60);
                    }
                  }}
                  placeholder="วางลิงก์หรือข้อความที่กด Share จาก YouTube / TikTok / IG / FB / Threads / X"
                  className="flex-1 h-11 px-4 rounded-xl bg-[#0C0F17] border border-[#F4EFE6]/14 text-[16px] sm:text-sm text-[#F4EFE6] placeholder:text-[#6E685F] focus:outline-none focus:border-[#D6A85E]"
                />
                <button
                  type="button"
                  disabled={loading || !urlInput.trim()}
                  onClick={() => void handleFetchPreview()}
                  className="h-11 px-4 rounded-xl bg-[#1A202E] hover:bg-[#222A3C] disabled:opacity-50 border border-[#D6A85E]/35 text-xs font-medium text-[#F0CFA0] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer shrink-0"
                >
                  {loading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Wand2 className="w-4 h-4" />
                  )}
                  <span>ดึงข้อมูล &amp; สรุปเนื้อหา</span>
                </button>
              </div>
            </div>

            {/* Optional Note / Caption */}
            <div className="space-y-1.5">
              <label className="block text-xs text-[#A39B8F]">
                แคปชัน / โน้ตสั้นๆ (ไม่บังคับ — ช่วยให้จัดหมวดลิงก์ Facebook / IG ที่ล็อกได้แม่นยำขึ้น)
              </label>
              <input
                type="text"
                value={noteInput}
                onChange={(e) => setNoteInput(e.target.value)}
                placeholder="เช่น คลิปสอนจัดแสง Cinema หรือเทคนิคเขียน Prompt..."
                className="w-full h-10 px-4 rounded-xl bg-[#0C0F17] border border-[#F4EFE6]/10 text-[16px] sm:text-sm text-[#F4EFE6] placeholder:text-[#686259] focus:outline-none focus:border-[#D6A85E]/50"
              />
            </div>

            {/* Optional Screenshot Upload for Locked Social Posts (FB / IG / Threads / TikTok) */}
            <div className="space-y-1.5">
              <label className="block text-xs text-[#A39B8F]">
                แนบภาพแคปหน้าจอ (แนะนำสำหรับโพสต์ Facebook / IG / Threads ที่โดนล็อก — AI จะอ่านข้อความในภาพและใช้เป็นปกให้อัตโนมัติ)
              </label>
              <input
                ref={screenshotInputRef}
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  void handleSelectScreenshot(file);
                  e.target.value = '';
                }}
                className="hidden"
              />
              {screenshotDataUrl ? (
                <div className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-[#0D111A] border border-[#D6A85E]/35">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={screenshotDataUrl}
                      alt="Screenshot preview"
                      className="w-16 h-12 rounded-lg object-cover border border-[#F4EFE6]/12 shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-[#F0CFA0] truncate">
                        แนบภาพแคปหน้าจอแล้ว
                      </p>
                      <p className="text-[11px] text-[#9C968B]">
                        Gemini Vision จะอ่านเนื้อหาจากภาพนี้โดยตรง
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => screenshotInputRef.current?.click()}
                      className="px-2.5 py-1.5 rounded-lg bg-[#161C29] hover:bg-[#1E2638] text-[11px] text-[#D8D1C5] cursor-pointer"
                    >
                      เปลี่ยนรูป
                    </button>
                    <button
                      type="button"
                      onClick={() => setScreenshotDataUrl('')}
                      aria-label="ลบภาพแคปหน้าจอ"
                      className="p-1.5 rounded-lg text-[#9C968B] hover:text-rose-300 hover:bg-rose-500/10 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => screenshotInputRef.current?.click()}
                  className="w-full py-3 px-4 rounded-xl border border-dashed border-[#D6A85E]/30 hover:border-[#D6A85E]/60 bg-[#0C0F17]/80 hover:bg-[#111623] text-xs text-[#C9C1B4] hover:text-[#F0CFA0] flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <ImagePlus className="w-4 h-4 text-[#D6A85E]" />
                  <span>แตะเพื่อเลือกรูปแคปหน้าจอจากมือถือ / คอม ให้ AI อ่านและสรุป</span>
                </button>
              )}
            </div>

            {/* Live Extracted Preview Card */}
            {preview && (
              <div className="rounded-2xl bg-[#0E121B] border border-[#D6A85E]/28 p-4 space-y-4 animate-fade-up">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-mono-archival uppercase tracking-[0.14em] text-[#E6C285]">
                    <Sparkles className="w-3.5 h-3.5" />
                    {preview.aiPowered ? 'วิเคราะห์ด้วย Gemini AI' : 'ดึงข้อมูลเบื้องต้น'}
                  </span>
                  <PlatformBadge platform={preview.platform} contentType={preview.contentType} compact />
                </div>

                {!preview.aiPowered && (
                  <p className="text-[11px] text-[#CFC8BC] bg-[#151A26] border border-[#D6A85E]/25 rounded-lg px-3 py-2 leading-relaxed">
                    {preview.aiError
                      ? `โหมดพื้นฐาน (${preview.aiError})`
                      : 'ยังไม่ได้เปิดโหมด AI วิเคราะห์อัตโนมัติบนเซิร์ฟเวอร์ — ตรวจสอบ GEMINI_API_KEY ใน Vercel แล้ว Redeploy'}
                  </p>
                )}

                {preview.metadataStatus === 'partial' && (
                  <p className="text-[11px] text-amber-200/85 bg-amber-500/10 border border-amber-400/25 rounded-lg px-3 py-2">
                    ลิงก์จากแพลตฟอร์มนี้จำกัดการดึงข้อมูลอัตโนมัติ คุณสามารถพิมพ์ชื่อเรื่องหรือสรุปเนื้อหาด้านล่างเพิ่มได้เลยครับ
                  </p>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                  <div className="sm:col-span-5 aspect-[16/10] rounded-xl overflow-hidden border border-[#F4EFE6]/10">
                    <EditorialCover
                      src={thumbnail}
                      title={title || preview.title}
                      category={category}
                      catalogueId={generateNextCatalogueId(existingItems)}
                      className="w-full h-full"
                    />
                  </div>
                  <div className="sm:col-span-7 space-y-2.5">
                    <input
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="หัวข้อเรื่อง"
                      className="w-full px-3 py-2 rounded-lg bg-[#080A0F] border border-[#F4EFE6]/12 text-sm font-medium text-[#F4EFE6] focus:outline-none focus:border-[#D6A85E]"
                    />
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as CategoryId)}
                      className="w-full px-3 py-2 rounded-lg bg-[#080A0F] border border-[#F4EFE6]/12 text-xs text-[#F0CFA0] focus:outline-none focus:border-[#D6A85E]"
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c.id} value={c.id}>
                          ชั้นหนังสือ: {c.name} ({c.nameTh})
                        </option>
                      ))}
                    </select>
                    <input
                      value={tagsText}
                      onChange={(e) => setTagsText(e.target.value)}
                      placeholder="แท็ก (คั่นด้วยจุลภาค)"
                      className="w-full px-3 py-1.5 rounded-lg bg-[#080A0F] border border-[#F4EFE6]/10 text-xs text-[#C4BCB0] focus:outline-none focus:border-[#D6A85E]"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-medium text-[#A39B8F]">
                    คำอธิบายสั้นบนการ์ด
                  </label>
                  <textarea
                    rows={2}
                    value={summary}
                    onChange={(e) => setSummary(e.target.value)}
                    placeholder="รายละเอียดเบื้องต้น..."
                    className="w-full px-3.5 py-2 rounded-xl bg-[#080A0F] border border-[#F4EFE6]/10 text-xs text-[#D5CEC2] focus:outline-none focus:border-[#D6A85E]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#E6C285]">
                    <FileText className="w-3.5 h-3.5" />
                    <span>สรุปเนื้อหาในวิดีโอ / โพสต์ (แก้ไขหรือเขียนเพิ่มได้)</span>
                  </label>
                  <textarea
                    rows={4}
                    value={detailedSummary}
                    onChange={(e) => setDetailedSummary(e.target.value)}
                    placeholder="สรุปใจความสำคัญ เนื้อหาข้างในคลิป/บทความ..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#080A0F] border border-[#D6A85E]/25 text-xs leading-relaxed text-[#E6E0D5] focus:outline-none focus:border-[#D6A85E]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-medium text-[#A39B8F]">
                    ประเด็นสำคัญ (Takeaways — ขึ้นบรรทัดใหม่ต่อข้อ)
                  </label>
                  <textarea
                    rows={2}
                    value={takeawaysText}
                    onChange={(e) => setTakeawaysText(e.target.value)}
                    placeholder={'ประเด็นที่ 1\nประเด็นที่ 2'}
                    className="w-full px-3.5 py-2 rounded-xl bg-[#080A0F] border border-[#F4EFE6]/10 text-xs text-[#D5CEC2] focus:outline-none focus:border-[#D6A85E]"
                  />
                </div>
              </div>
            )}

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-full text-xs text-[#A39B8F] hover:text-[#F4EFE6] cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                disabled={loading || !urlInput.trim()}
                className="btn-brass h-11 px-6 rounded-full text-sm font-semibold inline-flex items-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                <span>บันทึกลงห้องสมุด</span>
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleSubmitBatch} className="p-6 space-y-4">
            <div className="space-y-2">
              <label className="block text-xs text-[#D5CEC2]">
                วางข้อความหรือรายการลิงก์หลายๆ ลิงก์พร้อมกัน (ระบบจะสกัดทุก URL ดึงเนื้อหา และจัดหมวดหมู่ให้อัตโนมัติ)
              </label>
              <textarea
                rows={7}
                value={batchText}
                onChange={(e) => setBatchText(e.target.value)}
                placeholder={'https://www.youtube.com/watch?v=...\nhttps://www.tiktok.com/@...\nhttps://www.instagram.com/reel/...\nhttps://www.facebook.com/reel/...'}
                className="w-full p-4 rounded-xl bg-[#0C0F17] border border-[#F4EFE6]/14 text-xs font-mono-archival text-[#F4EFE6] placeholder:text-[#686259] focus:outline-none focus:border-[#D6A85E]"
              />
            </div>

            {batchProgress && (
              <div className="text-xs text-[#E6C285] font-mono-archival flex items-center gap-2">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>
                  กำลังดึงข้อมูลและจัดหมวดหมู่ {batchProgress.done} / {batchProgress.total} ลิงก์...
                </span>
              </div>
            )}

            <div className="flex items-center justify-between pt-2">
              <span className="text-xs text-[#8D8578]">
                ตรวจพบ {extractUrlsFromText(batchText).length} ลิงก์
              </span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-full text-xs text-[#A39B8F] hover:text-[#F4EFE6] cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={loading || extractUrlsFromText(batchText).length === 0}
                  className="btn-brass h-11 px-6 rounded-full text-sm font-semibold inline-flex items-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>นำเข้าทั้งหมด</span>
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

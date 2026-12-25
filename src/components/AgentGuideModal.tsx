import React, { useRef, useState } from 'react';
import {
  Bot,
  Check,
  CloudUpload,
  Copy,
  Download,
  Smartphone,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { LibraryItem } from '../types/library';
import { exportLibraryJson, type SyncMode } from '../utils/storage';

interface AgentGuideModalProps {
  open: boolean;
  onClose: () => void;
  items: LibraryItem[];
  syncMode: SyncMode;
  onImportItems: (imported: LibraryItem[]) => void;
  onClearDemos: () => void;
}

export const AgentGuideModal: React.FC<AgentGuideModalProps> = ({
  open,
  onClose,
  items,
  syncMode,
  onImportItems,
  onClearDemos,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [copied, setCopied] = useState(false);
  const [importMsg, setImportMsg] = useState('');

  if (!open) return null;

  const demoCount = items.filter((i) => i.isDemo).length;

  const handleDownloadJson = () => {
    const json = exportLibraryJson(items);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'library.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(exportLibraryJson(items));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const list = Array.isArray(parsed) ? parsed : Array.isArray(parsed.items) ? parsed.items : [];
      if (list.length === 0) {
        setImportMsg('ไม่พบรายการในไฟล์ JSON นี้');
        return;
      }
      onImportItems(list);
      setImportMsg(`นำเข้าข้อมูล ${list.length} รายการเรียบร้อยแล้ว`);
    } catch {
      setImportMsg('ไฟล์ JSON ไม่ถูกต้อง');
    }
    e.target.value = '';
  };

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
        <div className="sm:hidden flex justify-center pt-2.5 pb-1">
          <span className="w-10 h-1 rounded-full bg-[#F4EFE6]/20" />
        </div>
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-[#F4EFE6]/10">
          <div>
            <p className="font-mono-archival text-[10px] uppercase tracking-[0.22em] text-[#D6A85E]">
              Curator System & Vault
            </p>
            <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#F7F2E8]">
              Agent Workflow & การซิงก์ข้อมูล
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-[#141824] hover:bg-[#1E2434] border border-[#F4EFE6]/10 flex items-center justify-center text-[#C4BCB0] hover:text-[#F4EFE6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Status Banner */}
          <div className="rounded-2xl bg-[#111520] border border-[#D6A85E]/22 p-4 flex items-start gap-3.5">
            <div className="w-9 h-9 rounded-xl bg-[#D6A85E]/15 border border-[#D6A85E]/35 flex items-center justify-center text-[#F0CFA0] shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="text-xs leading-relaxed text-[#CFC8BC]">
              <p className="font-semibold text-[#F4EFE6] mb-0.5">
                โหมดการทำงานปัจจุบัน:{' '}
                <span className="text-[#E6C285]">
                  {syncMode === 'local-disk'
                    ? 'Local Live Sync (บันทึกลงไฟล์ public/data/library.json อัตโนมัติ)'
                    : 'Online Archive Mode (โหลดจากคลังหลัก + เก็บการเพิ่มใหม่บนเบราว์เซอร์)'}
                </span>
              </p>
              <p className="text-[#A39B8F]">
                คุณสามารถเพิ่มลิงก์ได้ทั้ง 2 ทาง คือ <strong>วางลิงก์ในแชท Antigravity</strong> หรือ{' '}
                <strong>กดปุ่ม + เพิ่มลิงก์บนหน้าเว็บนี้</strong>
              </p>
            </div>
          </div>

          {/* 3-Step Workflow Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-2xl bg-[#0D1018] border border-[#F4EFE6]/8 p-4 space-y-2">
              <Bot className="w-5 h-5 text-[#D6A85E]" />
              <h3 className="text-xs font-semibold text-[#F4EFE6]">1. โยนลิงก์ในแชท</h3>
              <p className="text-[11px] leading-relaxed text-[#9C968B]">
                แปะลิงก์ YouTube, Shorts, TikTok, IG, FB ในแชท Antigravity (คอมหรือมือถือ) Agent จะดึงปก แคชรูป และจัดหมวดให้อัตโนมัติ
              </p>
            </div>

            <div className="rounded-2xl bg-[#0D1018] border border-[#F4EFE6]/8 p-4 space-y-2">
              <Smartphone className="w-5 h-5 text-[#7BA7BC]" />
              <h3 className="text-xs font-semibold text-[#F4EFE6]">2. แชร์จากมือถือ (PWA)</h3>
              <p className="text-[11px] leading-relaxed text-[#9C968B]">
                เมื่อ Deploy ขึ้น Vercel แล้วกด &ldquo;Add to Home Screen&rdquo; บนมือถือ จะเปิดดูและกดแชร์ลิงก์เข้าเว็บได้ทันที
              </p>
            </div>

            <div className="rounded-2xl bg-[#0D1018] border border-[#F4EFE6]/8 p-4 space-y-2">
              <CloudUpload className="w-5 h-5 text-[#88B397]" />
              <h3 className="text-xs font-semibold text-[#F4EFE6]">3. ออนไลน์ได้ทุกที่</h3>
              <p className="text-[11px] leading-relaxed text-[#9C968B]">
                โปรเจกต์รองรับ Vercel Serverless (`/api/extract`) และ GitHub Pages พร้อมใช้งานทั้งมือถือและคอม
              </p>
            </div>
          </div>

          {/* Vault Actions */}
          <div className="rounded-2xl bg-[#0D1018] border border-[#F4EFE6]/10 p-5 space-y-3.5">
            <h3 className="font-mono-archival text-[11px] uppercase tracking-[0.2em] text-[#D6A85E]">
              Vault Data Management · จัดการข้อมูลคลัง
            </h3>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleDownloadJson}
                className="px-4 py-2 rounded-full bg-[#161B28] hover:bg-[#1E2536] border border-[#F4EFE6]/12 text-xs text-[#F4EFE6] inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-[#D6A85E]" />
                <span>ดาวน์โหลด library.json</span>
              </button>

              <button
                type="button"
                onClick={handleCopyJson}
                className="px-4 py-2 rounded-full bg-[#161B28] hover:bg-[#1E2536] border border-[#F4EFE6]/12 text-xs text-[#F4EFE6] inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                {copied ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-[#D6A85E]" />
                )}
                <span>{copied ? 'คัดลอก JSON แล้ว' : 'คัดลอก JSON'}</span>
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-4 py-2 rounded-full bg-[#161B28] hover:bg-[#1E2536] border border-[#F4EFE6]/12 text-xs text-[#F4EFE6] inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5 text-[#7BA7BC]" />
                <span>นำเข้าไฟล์ JSON</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>

            {importMsg && <p className="text-xs text-emerald-300">{importMsg}</p>}

            {demoCount > 0 && (
              <div className="pt-3 border-t border-[#F4EFE6]/8 flex items-center justify-between gap-3">
                <span className="text-xs text-[#9C968B]">
                  มีรายการตัวอย่างเริ่มต้นอยู่ {demoCount} รายการ
                </span>
                <button
                  type="button"
                  onClick={onClearDemos}
                  className="px-3.5 py-1.5 rounded-full bg-rose-500/12 hover:bg-rose-500/22 border border-rose-400/30 text-xs text-rose-200 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>ล้างรายการตัวอย่างทั้งหมด</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

import type { LibraryDocument, LibraryItem } from '../types/library';

const STORAGE_KEY = 'watchlater_athenaeum_items_v1';
const DELETED_KEY = 'watchlater_athenaeum_deleted_v1';

export type SyncMode = 'local-disk' | 'browser-cloud';

export function normalizeUrlClient(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  const withProto = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const u = new URL(withProto);
    const tracking = [
      'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content',
      'fbclid', 'igshid', 'igsh', 'si', 'feature', 'ref', 'is_from_webapp',
      'sender_device', '_r', '_t', 'mibextid',
    ];
    for (const k of Array.from(u.searchParams.keys())) {
      if (tracking.includes(k.toLowerCase()) || k.toLowerCase().startsWith('utm_')) {
        u.searchParams.delete(k);
      }
    }
    u.hash = '';
    return u.toString().replace(/\/$/, '') || u.toString();
  } catch {
    return trimmed;
  }
}

export function generateNextCatalogueId(items: LibraryItem[]): string {
  let maxNum = 0;
  for (const item of items) {
    const m = String(item.catalogueId || '').match(/(\d+)$/);
    if (m) maxNum = Math.max(maxNum, parseInt(m[1], 10));
  }
  return `VOL. ${String(maxNum + 1).padStart(3, '0')}`;
}

export function createItemId(): string {
  return `wl_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function readLocalOverrides(): LibraryItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function readDeletedIds(): Set<string> {
  try {
    const raw = localStorage.getItem(DELETED_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set();
  }
}

export function recordDeletedId(id: string): void {
  const set = readDeletedIds();
  set.add(id);
  try {
    localStorage.setItem(DELETED_KEY, JSON.stringify(Array.from(set)));
  } catch {
    // ignore storage quota errors
  }
}

export function clearDeletedIds(): void {
  try {
    localStorage.removeItem(DELETED_KEY);
  } catch {
    // ignore
  }
}

function mergeLibraries(baseItems: LibraryItem[], localItems: LibraryItem[], deletedIds: Set<string>): LibraryItem[] {
  const byKey = new Map<string, LibraryItem>();

  for (const item of baseItems) {
    if (deletedIds.has(item.id)) continue;
    const key = normalizeUrlClient(item.url);
    byKey.set(key, item);
  }

  for (const item of localItems) {
    if (deletedIds.has(item.id)) continue;
    // Do not resurrect removed demo items from stale browser cache
    if (item.isDemo && !baseItems.some((b) => b.id === item.id)) continue;
    const key = normalizeUrlClient(item.url);
    const existing = byKey.get(key);
    if (!existing) {
      byKey.set(key, item);
    } else {
      const existingTime = new Date(existing.updatedAt || existing.addedAt).getTime();
      const localTime = new Date(item.updatedAt || item.addedAt).getTime();
      if (localTime >= existingTime) {
        byKey.set(key, { ...existing, ...item });
      }
    }
  }

  return Array.from(byKey.values()).sort(
    (a, b) => new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime()
  );
}

export async function loadLibrary(): Promise<{ items: LibraryItem[]; syncMode: SyncMode }> {
  let baseItems: LibraryItem[] = [];
  let syncMode: SyncMode = 'browser-cloud';

  // In Vite local dev mode, prefer live /api/library endpoint (syncs straight with disk & Antigravity Agent)
  if (import.meta.env.DEV) {
    try {
      const res = await fetch('/api/library', { cache: 'no-store' });
      if (res.ok) {
        const doc = (await res.json()) as LibraryDocument;
        if (Array.isArray(doc.items)) {
          syncMode = 'local-disk';
          return { items: doc.items, syncMode };
        }
      }
    } catch {
      // fallback to static JSON
    }
  }

  // Static JSON load (Vercel / GitHub Pages / preview)
  try {
    const res = await fetch('./data/library.json', { cache: 'no-store' });
    if (res.ok) {
      const doc = (await res.json()) as LibraryDocument;
      if (Array.isArray(doc.items)) {
        baseItems = doc.items;
      }
    }
  } catch {
    // offline fallback
  }

  const localItems = readLocalOverrides();
  const deletedIds = readDeletedIds();
  return {
    items: mergeLibraries(baseItems, localItems, deletedIds),
    syncMode,
  };
}

export async function persistLibrary(items: LibraryItem[], syncMode: SyncMode): Promise<boolean> {
  // Always keep a browser backup
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // ignore
  }

  if (syncMode === 'local-disk' && import.meta.env.DEV) {
    try {
      const res = await fetch('/api/library', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items }),
      });
      return res.ok;
    } catch {
      return false;
    }
  }
  return true;
}

export function exportLibraryJson(items: LibraryItem[]): string {
  const doc: LibraryDocument = {
    version: 1,
    updatedAt: new Date().toISOString(),
    items,
  };
  return JSON.stringify(doc, null, 2);
}

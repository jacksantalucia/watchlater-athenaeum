import type { LibraryDocument, LibraryItem } from '../types/library';
import {
  deleteCloudItem,
  fetchCloudItems,
  isSupabaseConfigured,
  updateCloudItem,
  upsertCloudItems,
} from './supabaseClient';

const STORAGE_KEY = 'watchlater_athenaeum_items_v1';
const DELETED_KEY = 'watchlater_athenaeum_deleted_v1';

export type SyncMode = 'supabase-cloud' | 'local-disk' | 'browser-cloud';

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

function writeLocalCache(items: LibraryItem[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // ignore storage quota errors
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
  // 1. Primary: Supabase Cloud Database (real-time cross-device sync: Phone <-> PC <-> Agent)
  if (isSupabaseConfigured()) {
    try {
      const cloudItems = await fetchCloudItems();
      const cloudUrlSet = new Set(cloudItems.map((it) => normalizeUrlClient(it.url)));

      // One-time migration: push any non-demo links previously saved only in this device's localStorage
      const deletedIds = readDeletedIds();
      const unsyncedLocal = readLocalOverrides().filter(
        (it) =>
          !it.isDemo &&
          !deletedIds.has(it.id) &&
          it.url &&
          !cloudUrlSet.has(normalizeUrlClient(it.url))
      );

      let merged = cloudItems;
      if (unsyncedLocal.length > 0) {
        try {
          const uploaded = await upsertCloudItems(unsyncedLocal);
          merged = [...uploaded, ...cloudItems].sort(
            (a, b) => new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime()
          );
        } catch {
          // keep cloudItems if migration conflict occurs
        }
      }

      writeLocalCache(merged);
      return { items: merged, syncMode: 'supabase-cloud' };
    } catch {
      // Fallback gracefully when offline
    }
  }

  // 2. Fallback: Local Vite dev disk API
  if (import.meta.env.DEV) {
    try {
      const res = await fetch('/api/library', { cache: 'no-store' });
      if (res.ok) {
        const doc = (await res.json()) as LibraryDocument;
        if (Array.isArray(doc.items)) {
          return { items: doc.items, syncMode: 'local-disk' };
        }
      }
    } catch {
      // fallback to static JSON
    }
  }

  // 3. Fallback: Static JSON + localStorage
  let baseItems: LibraryItem[] = [];
  try {
    const res = await fetch('./data/library.json', { cache: 'no-store' });
    if (res.ok) {
      const doc = (await res.json()) as LibraryDocument;
      if (Array.isArray(doc.items)) baseItems = doc.items;
    }
  } catch {
    // offline
  }

  return {
    items: mergeLibraries(baseItems, readLocalOverrides(), readDeletedIds()),
    syncMode: 'browser-cloud',
  };
}

export async function syncAddItems(
  newItems: LibraryItem[],
  allItems: LibraryItem[],
  syncMode: SyncMode
): Promise<boolean> {
  writeLocalCache(allItems);
  if (syncMode === 'supabase-cloud') {
    try {
      await upsertCloudItems(newItems);
      return true;
    } catch {
      return false;
    }
  }
  return persistLibrary(allItems, syncMode);
}

export async function syncUpdateItem(
  updated: LibraryItem,
  allItems: LibraryItem[],
  syncMode: SyncMode
): Promise<boolean> {
  writeLocalCache(allItems);
  if (syncMode === 'supabase-cloud') {
    try {
      await updateCloudItem(updated);
      return true;
    } catch {
      return false;
    }
  }
  return persistLibrary(allItems, syncMode);
}

export async function syncDeleteItem(
  id: string,
  allItems: LibraryItem[],
  syncMode: SyncMode
): Promise<boolean> {
  recordDeletedId(id);
  writeLocalCache(allItems);
  if (syncMode === 'supabase-cloud') {
    try {
      await deleteCloudItem(id);
      return true;
    } catch {
      return false;
    }
  }
  return persistLibrary(allItems, syncMode);
}

export async function persistLibrary(items: LibraryItem[], syncMode: SyncMode): Promise<boolean> {
  writeLocalCache(items);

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

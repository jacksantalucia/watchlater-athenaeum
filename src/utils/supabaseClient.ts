import type { CategoryId, LibraryItem, PlatformId, WatchStatus } from '../types/library';

const SUPABASE_URL = (
  import.meta.env.VITE_SUPABASE_URL || 'https://ohxfvzjtyfrsnxfwzrbd.supabase.co'
).replace(/\/$/, '');

const SUPABASE_KEY =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  'sb_publishable_8Z38anaxFVV7mtOnZ6XQzg_BzmW64na';

const TABLE_ENDPOINT = `${SUPABASE_URL}/rest/v1/library_items`;

function baseHeaders(extra: Record<string, string> = {}): Record<string, string> {
  return {
    apikey: SUPABASE_KEY,
    'Content-Type': 'application/json',
    ...extra,
  };
}

interface DbLibraryRow {
  id: string;
  user_id?: string | null;
  catalogue_id: string;
  url: string;
  platform: string;
  content_type: string;
  domain: string;
  title: string;
  summary: string;
  detailed_summary: string;
  source_content: string;
  author: string;
  thumbnail: string;
  embed_url: string;
  category: string;
  tags: string[] | null;
  takeaways: string[] | null;
  notes: string;
  duration: string;
  status: string;
  is_favorite: boolean;
  is_featured: boolean;
  added_via: string;
  added_at: string;
  updated_at: string;
}

function rowToItem(row: DbLibraryRow): LibraryItem {
  return {
    id: row.id,
    catalogueId: row.catalogue_id || 'VOL. 001',
    url: row.url,
    platform: (row.platform as PlatformId) || 'web',
    contentType: row.content_type || 'Article',
    domain: row.domain || '',
    title: row.title,
    summary: row.summary || '',
    detailedSummary: row.detailed_summary || '',
    sourceContent: row.source_content || '',
    author: row.author || '',
    thumbnail: row.thumbnail || '',
    embedUrl: row.embed_url || '',
    category: (row.category as CategoryId) || 'general-archive',
    tags: Array.isArray(row.tags) ? row.tags : [],
    takeaways: Array.isArray(row.takeaways) ? row.takeaways : [],
    notes: row.notes || '',
    duration: row.duration || '',
    status: (row.status as WatchStatus) || 'unwatched',
    isFavorite: Boolean(row.is_favorite),
    isFeatured: Boolean(row.is_featured),
    addedVia: (row.added_via as LibraryItem['addedVia']) || 'web',
    addedAt: row.added_at || new Date().toISOString(),
    updatedAt: row.updated_at || row.added_at || new Date().toISOString(),
  };
}

function itemToRow(item: LibraryItem): DbLibraryRow {
  return {
    id: item.id,
    user_id: null,
    catalogue_id: item.catalogueId || 'VOL. 001',
    url: item.url,
    platform: item.platform || 'web',
    content_type: item.contentType || 'Article',
    domain: item.domain || '',
    title: item.title,
    summary: item.summary || '',
    detailed_summary: item.detailedSummary || '',
    source_content: (item.sourceContent || '').slice(0, 4500),
    author: item.author || '',
    thumbnail: item.thumbnail || '',
    embed_url: item.embedUrl || '',
    category: item.category || 'general-archive',
    tags: Array.isArray(item.tags) ? item.tags : [],
    takeaways: Array.isArray(item.takeaways) ? item.takeaways : [],
    notes: item.notes || '',
    duration: item.duration || '',
    status: item.status || 'unwatched',
    is_favorite: Boolean(item.isFavorite),
    is_featured: Boolean(item.isFeatured),
    added_via: item.addedVia || 'web',
    added_at: item.addedAt || new Date().toISOString(),
    updated_at: item.updatedAt || new Date().toISOString(),
  };
}

export function isSupabaseConfigured(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_KEY);
}

export async function fetchCloudItems(): Promise<LibraryItem[]> {
  const res = await fetch(`${TABLE_ENDPOINT}?select=*&order=added_at.desc`, {
    headers: baseHeaders(),
    cache: 'no-store',
  });
  if (!res.ok) {
    throw new Error(`Supabase fetch failed (${res.status})`);
  }
  const rows = (await res.json()) as DbLibraryRow[];
  return Array.isArray(rows) ? rows.map(rowToItem) : [];
}

export async function upsertCloudItems(items: LibraryItem[]): Promise<LibraryItem[]> {
  if (items.length === 0) return [];
  const rows = items.map(itemToRow);
  const res = await fetch(`${TABLE_ENDPOINT}?on_conflict=id`, {
    method: 'POST',
    headers: baseHeaders({
      Prefer: 'resolution=merge-duplicates,return=representation',
    }),
    body: JSON.stringify(rows),
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Supabase upsert failed (${res.status}): ${errText}`);
  }
  const saved = (await res.json()) as DbLibraryRow[];
  return Array.isArray(saved) ? saved.map(rowToItem) : items;
}

export async function updateCloudItem(item: LibraryItem): Promise<void> {
  const row = itemToRow({ ...item, updatedAt: new Date().toISOString() });
  const res = await fetch(`${TABLE_ENDPOINT}?id=eq.${encodeURIComponent(item.id)}`, {
    method: 'PATCH',
    headers: baseHeaders({ Prefer: 'return=minimal' }),
    body: JSON.stringify(row),
  });
  if (!res.ok) {
    throw new Error(`Supabase update failed (${res.status})`);
  }
}

export async function deleteCloudItem(id: string): Promise<void> {
  const res = await fetch(`${TABLE_ENDPOINT}?id=eq.${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: baseHeaders({ Prefer: 'return=minimal' }),
  });
  if (!res.ok) {
    throw new Error(`Supabase delete failed (${res.status})`);
  }
}

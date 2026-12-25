#!/usr/bin/env node
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CATEGORY_IDS } from './lib/categories.mjs';
import { extractLinkMetadata, normalizeUrl } from './lib/extractor.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const LIBRARY_PATH = path.join(ROOT, 'public', 'data', 'library.json');
const COVERS_DIR = path.join(ROOT, 'public', 'covers');
const SUPABASE_URL = (process.env.VITE_SUPABASE_URL || 'https://ohxfvzjtyfrsnxfwzrbd.supabase.co').replace(/\/$/, '');
const SUPABASE_KEY = process.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_8Z38anaxFVV7mtOnZ6XQzg_BzmW64na';

async function syncItemsToSupabase(items) {
  if (!SUPABASE_URL || !SUPABASE_KEY || !items?.length) return;
  try {
    const rows = items.map((item) => ({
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
      source_content: String(item.sourceContent || '').slice(0, 4500),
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
      added_via: item.addedVia || 'agent',
      added_at: item.addedAt || new Date().toISOString(),
      updated_at: item.updatedAt || new Date().toISOString(),
    }));
    await fetch(`${SUPABASE_URL}/rest/v1/library_items?on_conflict=id`, {
      method: 'POST',
      headers: {
        apikey: SUPABASE_KEY,
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates,return=minimal',
      },
      body: JSON.stringify(rows),
      signal: AbortSignal.timeout(8000),
    });
  } catch {
    // non-fatal if offline
  }
}

function parseArgs(argv) {
  const args = { urls: [], flags: {} };
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token.startsWith('--')) {
      const key = token.slice(2);
      const next = argv[i + 1];
      if (!next || next.startsWith('--')) {
        args.flags[key] = true;
      } else {
        args.flags[key] = next;
        i++;
      }
    } else {
      args.urls.push(token);
    }
  }
  if (args.flags.url) {
    args.urls.push(args.flags.url);
  }
  return args;
}

async function readLibrary() {
  try {
    const raw = await fs.readFile(LIBRARY_PATH, 'utf-8');
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed.items)) return parsed;
  } catch {
    // initialize empty
  }
  return {
    version: 1,
    updatedAt: new Date().toISOString(),
    items: [],
  };
}

function nextVolumeCode(items) {
  let maxNum = 0;
  for (const item of items) {
    const m = String(item.catalogueId || '').match(/(\d+)$/);
    if (m) maxNum = Math.max(maxNum, parseInt(m[1], 10));
  }
  return `VOL. ${String(maxNum + 1).padStart(3, '0')}`;
}

async function saveLibrary(lib) {
  lib.updatedAt = new Date().toISOString();
  await fs.mkdir(path.dirname(LIBRARY_PATH), { recursive: true });
  await fs.writeFile(LIBRARY_PATH, `${JSON.stringify(lib, null, 2)}\n`, 'utf-8');
}

function upsertItem(lib, incoming) {
  const norm = normalizeUrl(incoming.url);
  const existingIdx = lib.items.findIndex((it) => {
    try {
      return normalizeUrl(it.url) === norm;
    } catch {
      return it.url === incoming.url;
    }
  });

  if (existingIdx >= 0) {
    const prev = lib.items[existingIdx];
    const merged = {
      ...prev,
      ...incoming,
      id: prev.id,
      catalogueId: prev.catalogueId,
      addedAt: prev.addedAt,
      updatedAt: new Date().toISOString(),
      status: incoming.status || prev.status || 'unwatched',
      isFavorite: incoming.isFavorite ?? prev.isFavorite ?? false,
      isDemo: false,
    };
    lib.items[existingIdx] = merged;
    return { action: 'updated', item: merged };
  }

  const newItem = {
    id: `wl_${crypto.randomBytes(5).toString('hex')}`,
    catalogueId: nextVolumeCode(lib.items),
    url: norm,
    platform: incoming.platform || 'web',
    contentType: incoming.contentType || 'Article',
    domain: incoming.domain || '',
    title: incoming.title || norm,
    summary: incoming.summary || '',
    detailedSummary: incoming.detailedSummary || '',
    sourceContent: incoming.sourceContent ? String(incoming.sourceContent).slice(0, 3500) : '',
    author: incoming.author || '',
    thumbnail: incoming.thumbnail || '',
    embedUrl: incoming.embedUrl || '',
    category: CATEGORY_IDS.includes(incoming.category) ? incoming.category : 'general-archive',
    tags: Array.isArray(incoming.tags) ? incoming.tags.slice(0, 6) : [],
    takeaways: Array.isArray(incoming.takeaways) ? incoming.takeaways.slice(0, 5) : [],
    notes: incoming.notes || '',
    duration: incoming.duration || '',
    status: incoming.status || 'unwatched',
    isFavorite: Boolean(incoming.isFavorite),
    isFeatured: Boolean(incoming.isFeatured),
    addedAt: new Date().toISOString(),
    addedVia: incoming.addedVia || 'agent',
  };

  lib.items.unshift(newItem);
  return { action: 'created', item: newItem };
}

async function main() {
  const { urls, flags } = parseArgs(process.argv.slice(2));

  // Mode 1: Direct JSON upsert (ideal for Antigravity Agent after LLM enrichment)
  if (flags['upsert-json']) {
    const payload = JSON.parse(flags['upsert-json']);
    const lib = await readLibrary();
    const list = Array.isArray(payload) ? payload : [payload];
    const results = [];
    for (const entry of list) {
      results.push(upsertItem(lib, entry));
    }
    await saveLibrary(lib);
    await syncItemsToSupabase(results.map((r) => r.item));
    console.log(JSON.stringify({ ok: true, count: results.length, results }, null, 2));
    return;
  }

  if (urls.length === 0) {
    console.error('Usage: node scripts/ingest.mjs <url...> [--note "..."] [--category "..."] [--extract-only] [--no-cache-cover]');
    process.exit(1);
  }

  const cacheCoverDir = flags['no-cache-cover'] ? null : COVERS_DIR;
  const extracted = [];

  for (const rawUrl of urls) {
    const data = await extractLinkMetadata(rawUrl, {
      userNote: flags.note || '',
      cacheCoverDir,
      useGemini: !flags['no-gemini'],
    });

    if (flags.title) data.title = flags.title;
    if (flags.summary) data.summary = flags.summary;
    if (flags['detailed-summary']) data.detailedSummary = flags['detailed-summary'];
    if (flags.author) data.author = flags.author;
    if (flags.category && CATEGORY_IDS.includes(flags.category)) data.category = flags.category;
    if (flags.tags) {
      data.tags = String(flags.tags)
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
    }
    if (flags.takeaways) {
      data.takeaways = String(flags.takeaways)
        .split('|')
        .map((t) => t.trim())
        .filter(Boolean);
    }
    if (flags.duration) data.duration = flags.duration;
    if (flags.featured) data.isFeatured = true;
    extracted.push(data);
  }

  if (flags['extract-only']) {
    console.log(JSON.stringify({ ok: true, extracted }, null, 2));
    return;
  }

  const lib = await readLibrary();
  const results = [];
  for (const entry of extracted) {
    results.push(upsertItem(lib, { ...entry, addedVia: flags.via || 'agent' }));
  }
  await saveLibrary(lib);
  await syncItemsToSupabase(results.map((r) => r.item));
  console.log(JSON.stringify({ ok: true, libraryPath: LIBRARY_PATH, results }, null, 2));
}

main().catch((err) => {
  console.error(JSON.stringify({ ok: false, error: err.message }));
  process.exit(1);
});

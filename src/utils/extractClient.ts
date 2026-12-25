import type { CategoryId, ExtractedMetadata, PlatformId } from '../types/library';
import { normalizeUrlClient } from './storage';

const CLIENT_KEYWORDS: Record<Exclude<CategoryId, 'general-archive'>, string[]> = {
  'ai-tech': ['ai', 'llm', 'gpt', 'claude', 'gemini', 'openai', 'agent', 'automation', 'prompt', 'tech', 'เอไอ', 'ปัญญาประดิษฐ์', 'เทคโนโลยี'],
  'coding-dev': ['code', 'coding', 'react', 'typescript', 'javascript', 'python', 'nextjs', 'github', 'api', 'dev', 'software', 'เขียนโค้ด', 'โปรแกรม'],
  'business-finance': ['business', 'startup', 'marketing', 'brand', 'finance', 'invest', 'stock', 'money', 'ธุรกิจ', 'การเงิน', 'ลงทุน', 'การตลาด', 'หุ้น'],
  'design-craft': ['design', 'ui', 'ux', 'figma', 'cinema', 'film', 'lighting', 'photo', 'architecture', 'art', 'ดีไซน์', 'ออกแบบ', 'ถ่ายภาพ', 'ตัดต่อ'],
  'mindset-productivity': ['productivity', 'habit', 'focus', 'mindset', 'psychology', 'book', 'learning', 'notion', 'พัฒนาตัวเอง', 'จิตวิทยา', 'วิธีคิด', 'สรุปหนังสือ'],
  'science-ideas': ['science', 'physics', 'space', 'neuroscience', 'health', 'sleep', 'history', 'วิทยาศาสตร์', 'สุขภาพ', 'ประวัติศาสตร์', 'สารคดี'],
  'lifestyle-culture': ['food', 'recipe', 'coffee', 'cafe', 'travel', 'japan', 'kyoto', 'fitness', 'อาหาร', 'คาเฟ่', 'กาแฟ', 'ท่องเที่ยว', 'ออกกำลังกาย'],
  'media-inspiration': ['podcast', 'interview', 'music', 'movie', 'series', 'story', 'พอดแคสต์', 'สัมภาษณ์', 'หนัง', 'เพลง', 'แรงบันดาลใจ'],
};

export function detectPlatformClient(urlStr: string): {
  platform: PlatformId;
  contentType: string;
  domain: string;
  embedUrl?: string;
  fallbackThumb?: string;
} {
  try {
    const u = new URL(urlStr);
    const host = u.hostname.replace(/^(www\.|m\.|mobile\.)/, '').toLowerCase();
    const pathname = u.pathname.toLowerCase();

    if (host === 'youtu.be' || host.includes('youtube.com')) {
      const isShort = pathname.startsWith('/shorts/');
      let ytId = '';
      if (host === 'youtu.be') ytId = u.pathname.split('/').filter(Boolean)[0] || '';
      else if (isShort) ytId = u.pathname.split('/')[2] || '';
      else ytId = u.searchParams.get('v') || '';

      return {
        platform: isShort ? 'youtube-shorts' : 'youtube',
        contentType: isShort ? 'Short' : 'Video',
        domain: 'youtube.com',
        embedUrl: ytId ? `https://www.youtube.com/embed/${ytId}` : undefined,
        fallbackThumb: ytId ? `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg` : undefined,
      };
    }
    if (host.includes('tiktok.com')) {
      return { platform: 'tiktok', contentType: 'Short', domain: 'tiktok.com' };
    }
    if (host.includes('instagram.com') || host === 'instagr.am') {
      const isReel = pathname.includes('/reel/') || pathname.includes('/reels/');
      return { platform: 'instagram', contentType: isReel ? 'Reel' : 'Post', domain: 'instagram.com' };
    }
    if (host.includes('facebook.com') || host === 'fb.watch' || host === 'fb.com') {
      const isReel = pathname.includes('/reel/') || pathname.includes('/reels/');
      const isVideo = host === 'fb.watch' || pathname.includes('/videos/') || pathname.includes('/watch');
      return {
        platform: 'facebook',
        contentType: isReel ? 'Reel' : isVideo ? 'Video' : 'Post',
        domain: 'facebook.com',
      };
    }
    if (host.includes('threads.net') || host.includes('threads.com')) {
      return { platform: 'threads', contentType: 'Post', domain: 'threads.net' };
    }
    if (host === 'x.com' || host === 'twitter.com') {
      return { platform: 'x', contentType: 'Post', domain: 'x.com' };
    }
    return { platform: 'web', contentType: 'Article', domain: host };
  } catch {
    return { platform: 'web', contentType: 'Article', domain: 'web' };
  }
}

export function classifyClientFallback(text: string): CategoryId {
  const lower = text.toLowerCase();
  let best: CategoryId = 'general-archive';
  let bestScore = 0;

  for (const [cat, kws] of Object.entries(CLIENT_KEYWORDS) as [Exclude<CategoryId, 'general-archive'>, string[]][]) {
    let score = 0;
    for (const kw of kws) {
      if (lower.includes(kw)) score += 1;
    }
    if (score > bestScore) {
      bestScore = score;
      best = cat;
    }
  }
  return best;
}

export function extractUrlsFromText(input: string): string[] {
  const matches = input.match(/https?:\/\/[^\s"'<>]+/gi) || [];
  const cleaned = matches.map((m) => m.replace(/[),.;!?]+$/, ''));
  return Array.from(new Set(cleaned));
}

export async function compressImageFileToDataUrl(file: File, maxWidth = 1080, quality = 0.78): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('ไม่สามารถอ่านไฟล์รูปภาพได้'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('ไฟล์ภาพไม่ถูกต้อง'));
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result || ''));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}

export async function extractMetadataSmart(
  rawUrl: string,
  note = '',
  screenshotDataUrl = ''
): Promise<ExtractedMetadata> {
  const url = normalizeUrlClient(rawUrl);

  let apiFailReason = '';

  // 1. Try Serverless / Local Dev API (/api/extract) first
  try {
    const res = await fetch('/api/extract', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url, note, screenshotDataUrl }),
    });
    const ct = res.headers.get('content-type') || '';
    if (res.ok && ct.includes('application/json')) {
      const json = await res.json();
      if (json?.ok && json?.data) {
        return json.data as ExtractedMetadata;
      }
      apiFailReason = json?.error || `API error (${res.status})`;
    } else {
      apiFailReason = `API ตอบกลับผิดรูปแบบ (HTTP ${res.status})`;
    }
  } catch (err: any) {
    apiFailReason = err?.message || 'ไม่สามารถเชื่อมต่อ /api/extract ได้';
  }

  // 2. Client-side graceful fallback (works even on pure static hosting)
  const info = detectPlatformClient(url);
  let title = '';
  let author = info.domain;
  let thumbnail = info.fallbackThumb || '';

  // YouTube & TikTok oEmbed support CORS or noembed fallback
  try {
    const noembedRes = await fetch(`https://noembed.com/embed?url=${encodeURIComponent(url)}`);
    if (noembedRes.ok) {
      const data = await noembedRes.json();
      if (data?.title && !data?.error) {
        title = data.title;
        author = data.author_name || author;
        thumbnail = data.thumbnail_url || thumbnail;
      }
    }
  } catch {
    // ignore
  }

  if (!title) {
    if (note.trim()) {
      title = note.trim().split('\n')[0].slice(0, 90);
    } else {
      const label =
        info.platform === 'youtube-shorts'
          ? 'YouTube Short'
          : info.platform === 'youtube'
            ? 'YouTube Video'
            : info.platform === 'tiktok'
              ? 'TikTok Clip'
              : info.platform === 'instagram'
                ? `Instagram ${info.contentType}`
                : info.platform === 'facebook'
                  ? `Facebook ${info.contentType}`
                  : info.platform === 'threads'
                    ? 'Threads Post'
                    : info.platform === 'x'
                      ? 'X Post'
                      : info.domain;
      title = `${label} — Saved Volume`;
    }
  }

  const category = classifyClientFallback(`${title} ${note} ${url}`);
  const summary =
    note.trim() ||
    `${info.contentType} จาก ${author} ที่บันทึกเก็บไว้ในคลังความรู้เพื่อกลับมาเปิดดูภายหลัง`;

  return {
    url,
    platform: info.platform,
    contentType: info.contentType,
    domain: info.domain,
    title,
    summary,
    detailedSummary: note.trim()
      ? `สรุปจากโน้ตที่บันทึกไว้:\n${note.trim()}`
      : '',
    author,
    thumbnail: thumbnail || screenshotDataUrl,
    embedUrl: info.embedUrl,
    category,
    tags: [info.contentType, info.platform === 'web' ? info.domain : info.platform.toUpperCase()],
    takeaways: [],
    notes: note,
    metadataStatus: title.includes('Saved Volume') ? 'partial' : 'complete',
    aiPowered: false,
    aiError: apiFailReason,
  };
}

import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { classifyContent, enrichWithGemini } from './classifier.mjs';

const TRACKING_PARAMS = new Set([
  'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'utm_id',
  'fbclid', 'igshid', 'igsh', 'si', 'feature', 'ref', 'ref_src', 'ref_url',
  'is_from_webapp', 'sender_device', 'sender_web_id', '_r', '_t', 'share_app_id',
  'share_item_id', 'tt_from', 'u_code', 'checksum', 'sec_uid', 'mibextid',
]);

const GENERIC_BLOCKED_TITLES = [
  /^instagram$/i,
  /^log\s?in.*instagram/i,
  /^facebook$/i,
  /^log\s?in.*facebook/i,
  /^log in or sign up to view/i,
  /^watch\s*\|\s*facebook/i,
  /^tiktok\s*-\s*make your day/i,
  /^x$/i,
  /^just a moment/i,
  /^access denied/i,
  /^attention required/i,
];

const BROWSER_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36';

const PREVIEW_BOT_UA =
  'facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)';

export function normalizeUrl(rawUrl) {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed) throw new Error('Empty URL');
  const withProto = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  const u = new URL(withProto);
  for (const key of Array.from(u.searchParams.keys())) {
    if (TRACKING_PARAMS.has(key.toLowerCase()) || key.toLowerCase().startsWith('utm_')) {
      u.searchParams.delete(key);
    }
  }
  u.hash = '';
  return u.toString().replace(/\/$/, '') || u.toString();
}

export function extractYouTubeId(urlStr) {
  try {
    const u = new URL(urlStr);
    const host = u.hostname.replace(/^www\./, '').toLowerCase();
    if (host === 'youtu.be') {
      return u.pathname.split('/').filter(Boolean)[0] || null;
    }
    if (host.includes('youtube.com')) {
      if (u.pathname.startsWith('/shorts/')) return u.pathname.split('/')[2] || null;
      if (u.pathname.startsWith('/embed/')) return u.pathname.split('/')[2] || null;
      if (u.pathname.startsWith('/live/')) return u.pathname.split('/')[2] || null;
      return u.searchParams.get('v');
    }
  } catch {
    return null;
  }
  return null;
}

export function detectPlatform(urlStr) {
  let u;
  try {
    u = new URL(urlStr);
  } catch {
    return { platform: 'web', contentType: 'Article', domain: '' };
  }

  const host = u.hostname.replace(/^(www\.|m\.|mobile\.)/, '').toLowerCase();
  const pathname = u.pathname.toLowerCase();

  if (host === 'youtu.be' || host.includes('youtube.com')) {
    const isShort = pathname.startsWith('/shorts/');
    return {
      platform: isShort ? 'youtube-shorts' : 'youtube',
      contentType: isShort ? 'Short' : 'Video',
      domain: 'youtube.com',
    };
  }
  if (host.includes('tiktok.com')) {
    return { platform: 'tiktok', contentType: 'Short', domain: 'tiktok.com' };
  }
  if (host.includes('instagram.com') || host === 'instagr.am') {
    const isReel = pathname.includes('/reel/') || pathname.includes('/reels/');
    return {
      platform: 'instagram',
      contentType: isReel ? 'Reel' : 'Post',
      domain: 'instagram.com',
    };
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
}

export function decodeHtmlEntities(str = '') {
  return String(str)
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => {
      try {
        return String.fromCodePoint(parseInt(hex, 16));
      } catch {
        return '';
      }
    })
    .replace(/&#(\d+);/g, (_, dec) => {
      try {
        return String.fromCodePoint(parseInt(dec, 10));
      } catch {
        return '';
      }
    })
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .trim();
}

function isGenericBlockedTitle(title) {
  if (!title) return true;
  const t = title.trim();
  if (t.length < 3) return true;
  return GENERIC_BLOCKED_TITLES.some((re) => re.test(t));
}

function formatDurationSeconds(secNum) {
  const sec = Number(secNum);
  if (!Number.isFinite(sec) || sec <= 0) return '';
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = Math.floor(sec % 60);
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function extractArticleTextFromHtml(html) {
  if (!html) return '';
  // Focus on <article> or <main> if available
  const articleMatch = html.match(/<article\b[^>]*>([\s\S]*?)<\/article>/i);
  const mainMatch = !articleMatch ? html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i) : null;
  let block = articleMatch?.[1] || mainMatch?.[1] || html;

  // Strip scripts, styles, nav, header, footer, aside, svg
  block = block
    .replace(/<(script|style|noscript|svg|nav|header|footer|aside|form)[^>]*>[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ');

  // Extract paragraph & heading texts
  const chunks = [];
  const tagRegex = /<(h1|h2|h3|p|li)\b[^>]*>([\s\S]*?)<\/\1>/gi;
  let m;
  while ((m = tagRegex.exec(block)) !== null) {
    const clean = decodeHtmlEntities(m[2].replace(/<[^>]+>/g, ' '))
      .replace(/\s+/g, ' ')
      .trim();
    if (clean.length >= 28) {
      chunks.push(clean);
    }
    if (chunks.join('\n').length > 6500) break;
  }

  if (chunks.length >= 2) {
    return chunks.join('\n\n').slice(0, 6500).trim();
  }

  // Fallback for pages without semantic <p> tags (e.g. tables / <br> layouts)
  const plainText = decodeHtmlEntities(
    block
      .replace(/<(br|\/div|\/tr|\/td|\/p|\/li|\/h[1-6])[^>]*>/gi, '\n')
      .replace(/<[^>]+>/g, ' ')
  )
    .split('\n')
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .filter((line) => line.length >= 30)
    .join('\n\n');

  return plainText.slice(0, 6500).trim();
}

function extractBalancedJson(source, marker) {
  const idx = source.indexOf(marker);
  if (idx === -1) return null;
  const start = source.indexOf('{', idx + marker.length);
  if (start === -1) return null;

  let depth = 0;
  let inString = false;
  let escaped = false;
  for (let i = start; i < source.length; i++) {
    const ch = source[i];
    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (ch === '\\') {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }
    if (ch === '"') {
      inString = true;
    } else if (ch === '{') {
      depth++;
    } else if (ch === '}') {
      depth--;
      if (depth === 0) {
        try {
          return JSON.parse(source.slice(start, i + 1));
        } catch {
          return null;
        }
      }
    }
  }
  return null;
}

async function extractYouTubeDeepData(html) {
  if (!html) return { fullDescription: '', duration: '', transcript: '' };
  const playerResponse =
    extractBalancedJson(html, 'ytInitialPlayerResponse = ') ||
    extractBalancedJson(html, 'ytInitialPlayerResponse=');

  const fullDescription = playerResponse?.videoDetails?.shortDescription || '';
  const duration = formatDurationSeconds(playerResponse?.videoDetails?.lengthSeconds);
  let transcript = '';

  const tracks = playerResponse?.captions?.playerCaptionsTracklistRenderer?.captionTracks;
  if (Array.isArray(tracks) && tracks.length > 0) {
    // Prefer Thai, then English, then first available
    const preferred =
      tracks.find((t) => /^th/i.test(t.languageCode) && !t.kind) ||
      tracks.find((t) => /^th/i.test(t.languageCode)) ||
      tracks.find((t) => /^en/i.test(t.languageCode) && !t.kind) ||
      tracks.find((t) => /^en/i.test(t.languageCode)) ||
      tracks[0];

    if (preferred?.baseUrl) {
      try {
        const jsonUrl = preferred.baseUrl.includes('fmt=')
          ? preferred.baseUrl
          : `${preferred.baseUrl}&fmt=json3`;
        const res = await fetch(jsonUrl, {
          headers: { 'User-Agent': BROWSER_UA },
          signal: AbortSignal.timeout(6000),
        });
        if (res.ok) {
          const text = await res.text();
          if (text.trim().startsWith('{')) {
            const parsed = JSON.parse(text);
            const parts = [];
            for (const ev of parsed.events || []) {
              if (!Array.isArray(ev.segs)) continue;
              const segText = ev.segs.map((s) => s.utf8 || '').join('').replace(/\s+/g, ' ').trim();
              if (segText) parts.push(segText);
            }
            transcript = parts.join(' ').replace(/\s+/g, ' ').trim().slice(0, 7500);
          } else if (text.includes('<text')) {
            const matches = text.match(/<text[^>]*>([\s\S]*?)<\/text>/gi) || [];
            const parts = matches.map((tag) =>
              decodeHtmlEntities(tag.replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim()
            );
            transcript = parts.filter(Boolean).join(' ').slice(0, 7500);
          }
        }
      } catch {
        // ignore caption fetch failures
      }
    }
  }

  return { fullDescription, duration, transcript };
}

function extractMetaFromHtml(html, baseUrl) {
  const metas = {};
  const metaTagRegex = /<meta\s+[^>]*>/gi;
  let match;
  while ((match = metaTagRegex.exec(html)) !== null) {
    const tag = match[0];
    const propMatch = tag.match(/(?:property|name)\s*=\s*["']([^"']+)["']/i);
    const contentMatch = tag.match(/content\s*=\s*["']([^"']*)["']/i);
    if (propMatch && contentMatch) {
      const key = propMatch[1].toLowerCase();
      if (!metas[key]) metas[key] = decodeHtmlEntities(contentMatch[1]);
    }
  }

  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const pageTitle = titleMatch ? decodeHtmlEntities(titleMatch[1].replace(/\s+/g, ' ')) : '';

  let ldData = {};
  const ldRegex = /<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let ldMatch;
  while ((ldMatch = ldRegex.exec(html)) !== null) {
    try {
      const raw = JSON.parse(ldMatch[1].trim());
      const items = Array.isArray(raw) ? raw : raw['@graph'] ? raw['@graph'] : [raw];
      for (const item of items) {
        if (!item || typeof item !== 'object') continue;
        if (!ldData.title && (item.headline || item.name)) ldData.title = String(item.headline || item.name);
        if (!ldData.description && item.description) ldData.description = String(item.description);
        if (!ldData.articleBody && item.articleBody) ldData.articleBody = String(item.articleBody);
        if (!ldData.author && item.author) {
          ldData.author = typeof item.author === 'string'
            ? item.author
            : Array.isArray(item.author)
              ? item.author[0]?.name
              : item.author.name;
        }
        if (!ldData.image && item.image) {
          ldData.image = typeof item.image === 'string'
            ? item.image
            : Array.isArray(item.image)
              ? (typeof item.image[0] === 'string' ? item.image[0] : item.image[0]?.url)
              : item.image.url;
        }
      }
    } catch {
      // ignore invalid JSON-LD
    }
  }

  let rawImage = metas['og:image'] || metas['twitter:image'] || metas['twitter:image:src'] || ldData.image || '';
  if (rawImage) {
    try {
      rawImage = new URL(rawImage, baseUrl).toString();
    } catch {
      // keep raw
    }
    if (/(rsrc\.php|static\.xx\.fbcdn\.net\/rsrc|facebook\.com\/images\/fb_icon|instagram\.com\/static\/images|favicon\.ico)/i.test(rawImage)) {
      rawImage = '';
    }
  }

  return {
    title: metas['og:title'] || metas['twitter:title'] || ldData.title || pageTitle || '',
    description: metas['og:description'] || metas['twitter:description'] || metas['description'] || ldData.description || '',
    articleBody: ldData.articleBody || '',
    thumbnail: rawImage,
    author: metas['author'] || metas['article:author'] || ldData.author || metas['og:site_name'] || '',
    siteName: metas['og:site_name'] || '',
  };
}

async function fetchJsonSafe(url, timeoutMs = 4000) {
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': BROWSER_UA, Accept: 'application/json' },
      redirect: 'follow',
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

async function fetchHtmlSafe(url, timeoutMs = 4500, maxBytes = 1500000, userAgent = BROWSER_UA) {
  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': userAgent,
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'th,en-US;q=0.9,en;q=0.8',
      },
      redirect: 'follow',
      signal: AbortSignal.timeout(timeoutMs),
    });
    const finalUrl = res.url || url;
    if (!res.ok) return { html: '', finalUrl };
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('text/html') && !contentType.includes('application/xhtml')) {
      return { html: '', finalUrl };
    }
    const text = await res.text();
    return { html: text.slice(0, maxBytes), finalUrl };
  } catch {
    return { html: '', finalUrl: url };
  }
}

export async function cacheCoverImage(imageUrl, coversDir) {
  if (!imageUrl || !coversDir) return imageUrl || '';
  if (imageUrl.startsWith('/covers/')) return imageUrl;
  try {
    const res = await fetch(imageUrl, {
      headers: { 'User-Agent': BROWSER_UA, Accept: 'image/*,*/*;q=0.8' },
      redirect: 'follow',
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return imageUrl;
    const ct = (res.headers.get('content-type') || '').toLowerCase();
    if (!ct.startsWith('image/')) return imageUrl;

    const ext = ct.includes('png')
      ? '.png'
      : ct.includes('webp')
        ? '.webp'
        : ct.includes('gif')
          ? '.gif'
          : '.jpg';

    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < 1500) return imageUrl;

    await fs.mkdir(coversDir, { recursive: true });
    const hash = crypto.createHash('sha1').update(imageUrl).digest('hex').slice(0, 14);
    const fileName = `cover-${hash}${ext}`;
    await fs.writeFile(path.join(coversDir, fileName), buf);
    return `/covers/${fileName}`;
  } catch {
    return imageUrl;
  }
}

function buildFallbackTitle(urlStr, platformInfo, userNote = '') {
  if (userNote && userNote.trim().length >= 4) {
    const firstLine = userNote.trim().split('\n')[0].trim();
    return firstLine.length > 90 ? `${firstLine.slice(0, 87)}...` : firstLine;
  }
  try {
    const u = new URL(urlStr);
    const segments = u.pathname.split('/').filter(Boolean);
    const last = segments[segments.length - 1] || '';
    const readable = decodeURIComponent(last).replace(/[-_]+/g, ' ').trim();
    if (readable.length >= 6 && !/^[0-9a-zA-Z]{8,18}$/.test(readable)) {
      return readable.charAt(0).toUpperCase() + readable.slice(1);
    }
    const labelMap = {
      youtube: 'YouTube Video',
      'youtube-shorts': 'YouTube Short',
      tiktok: 'TikTok Clip',
      instagram: `Instagram ${platformInfo.contentType}`,
      facebook: `Facebook ${platformInfo.contentType}`,
      threads: 'Threads Post',
      x: 'X Post',
      web: platformInfo.domain || 'Saved Link',
    };
    return `${labelMap[platformInfo.platform] || 'Saved Link'} (${platformInfo.domain})`;
  } catch {
    return 'Saved WatchLater Item';
  }
}

export async function extractLinkMetadata(rawUrl, options = {}) {
  const { userNote = '', screenshotDataUrl = '', cacheCoverDir = null, useGemini = true } = options;
  const normalizedUrl = normalizeUrl(rawUrl);
  let workingUrl = normalizedUrl;
  let platformInfo = detectPlatform(workingUrl);

  let title = '';
  let description = '';
  let thumbnail = '';
  let author = '';
  let embedUrl = '';
  let duration = '';
  let sourceContent = '';
  let metadataStatus = 'complete';

  // 1. Platform-specific extraction
  if (platformInfo.platform === 'youtube' || platformInfo.platform === 'youtube-shorts') {
    const ytId = extractYouTubeId(workingUrl);
    if (ytId) {
      embedUrl = `https://www.youtube.com/embed/${ytId}`;
      thumbnail = `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`;
    }
    const [oembed, htmlRes] = await Promise.all([
      fetchJsonSafe(`https://www.youtube.com/oembed?url=${encodeURIComponent(workingUrl)}&format=json`, 3500),
      fetchHtmlSafe(workingUrl, 4000, 1800000),
    ]);

    if (oembed) {
      title = oembed.title || title;
      author = oembed.author_name || author;
      thumbnail = oembed.thumbnail_url || thumbnail;
    }

    if (htmlRes.html) {
      const meta = extractMetaFromHtml(htmlRes.html, workingUrl);
      if (!title && meta.title) title = meta.title.replace(/\s*-\s*YouTube$/i, '').trim();
      const isGenericYtDesc = /เพลิดเพลินไปกับวิดีโอและเพลงที่คุณชอบ|enjoy the videos and music you love/i.test(
        meta.description || ''
      );
      if (meta.description && !isGenericYtDesc) description = meta.description;
      if (meta.thumbnail) thumbnail = meta.thumbnail;

      const deep = await extractYouTubeDeepData(htmlRes.html);
      if (deep.duration) duration = deep.duration;
      if (deep.fullDescription && deep.fullDescription.length > description.length) {
        description = deep.fullDescription;
      }
      if (deep.transcript) {
        sourceContent = deep.transcript;
      } else if (deep.fullDescription) {
        sourceContent = deep.fullDescription.slice(0, 4000);
      }
    }
  } else if (platformInfo.platform === 'tiktok') {
    const oembed = await fetchJsonSafe(
      `https://www.tiktok.com/oembed?url=${encodeURIComponent(workingUrl)}`
    );
    if (oembed) {
      title = oembed.title || '';
      author = oembed.author_name ? `@${oembed.author_name.replace(/^@/, '')}` : '';
      thumbnail = oembed.thumbnail_url || '';
      description = oembed.title || '';
      sourceContent = oembed.title || '';
    }
    if (!title || !thumbnail) {
      const { html, finalUrl } = await fetchHtmlSafe(workingUrl, 7000);
      workingUrl = normalizeUrl(finalUrl || workingUrl);
      platformInfo = detectPlatform(workingUrl);
      if (html) {
        const meta = extractMetaFromHtml(html, workingUrl);
        if (!title && !isGenericBlockedTitle(meta.title)) title = meta.title;
        if (!description && meta.description) description = meta.description;
        if (!thumbnail && meta.thumbnail) thumbnail = meta.thumbnail;
        if (!author && meta.author) author = meta.author;
        if (!sourceContent && meta.description) sourceContent = meta.description;
      }
      if ((!title || !thumbnail) && workingUrl !== normalizedUrl) {
        const oembed2 = await fetchJsonSafe(
          `https://www.tiktok.com/oembed?url=${encodeURIComponent(workingUrl)}`
        );
        if (oembed2) {
          title = title || oembed2.title || '';
          author = author || (oembed2.author_name ? `@${oembed2.author_name.replace(/^@/, '')}` : '');
          thumbnail = thumbnail || oembed2.thumbnail_url || '';
          sourceContent = sourceContent || oembed2.title || '';
        }
      }
    }
  } else {
    // Facebook, Instagram, Threads, X, General Web
    const isSocialMetaTarget = ['instagram', 'facebook', 'threads'].includes(platformInfo.platform);

    // X / Twitter rich metadata via public FxTwitter API first (gets full text + media thumbnail!)
    if (platformInfo.platform === 'x') {
      const m = workingUrl.match(/(?:x\.com|twitter\.com)\/([^/]+)\/status\/(\d+)/i);
      if (m) {
        const fx = await fetchJsonSafe(`https://api.fxtwitter.com/${m[1]}/status/${m[2]}`, 4500);
        const tw = fx?.tweet;
        if (tw) {
          author = tw.author?.name ? `${tw.author.name} (@${tw.author.screen_name})` : `@${m[1]}`;
          const bodyText = String(tw.text || '').trim();
          if (bodyText) {
            title = bodyText.length > 96 ? `${bodyText.slice(0, 93)}...` : bodyText;
            description = bodyText;
            sourceContent = bodyText;
          }
          const mediaThumb =
            tw.media?.photos?.[0]?.url ||
            tw.media?.videos?.[0]?.thumbnail_url ||
            tw.author?.avatar_url ||
            '';
          if (mediaThumb) thumbnail = mediaThumb;
        }
      }
    }

    // For IG / Facebook / Threads, try Preview-Bot User-Agent first (returns og:title, og:description, og:image on public posts!)
    let { html, finalUrl } = await fetchHtmlSafe(
      workingUrl,
      5000,
      900000,
      isSocialMetaTarget ? PREVIEW_BOT_UA : BROWSER_UA
    );

    if (finalUrl && finalUrl !== workingUrl) {
      try {
        const resolved = normalizeUrl(finalUrl);
        if (!/\/login/i.test(resolved)) {
          workingUrl = resolved;
          platformInfo = detectPlatform(workingUrl);
        }
      } catch {
        // ignore
      }
    }

    let meta = html ? extractMetaFromHtml(html, workingUrl) : { title: '', description: '', articleBody: '', thumbnail: '', author: '' };

    // If Preview-Bot UA didn't yield title/image on social link, retry with standard Browser UA
    if (isSocialMetaTarget && (isGenericBlockedTitle(meta.title) || !meta.thumbnail)) {
      const retry = await fetchHtmlSafe(workingUrl, 4500, 900000, BROWSER_UA);
      if (retry.html) {
        const retryMeta = extractMetaFromHtml(retry.html, retry.finalUrl || workingUrl);
        if (isGenericBlockedTitle(meta.title) && !isGenericBlockedTitle(retryMeta.title)) meta.title = retryMeta.title;
        if (!meta.description && retryMeta.description) meta.description = retryMeta.description;
        if (!meta.thumbnail && retryMeta.thumbnail) meta.thumbnail = retryMeta.thumbnail;
        if (!meta.author && retryMeta.author) meta.author = retryMeta.author;
        if (!meta.articleBody && retryMeta.articleBody) meta.articleBody = retryMeta.articleBody;
        html = retry.html;
      }
    }

    if (html) {
      if (!title && !isGenericBlockedTitle(meta.title)) title = meta.title;
      if (!description && meta.description && !/^log\s?in/i.test(meta.description)) description = meta.description;
      if (!thumbnail && meta.thumbnail) thumbnail = meta.thumbnail;
      if (!author && meta.author && !/^(instagram|facebook|x|threads)$/i.test(meta.author)) author = meta.author;

      if (platformInfo.platform === 'web') {
        const bodyText = meta.articleBody || extractArticleTextFromHtml(html);
        sourceContent = bodyText || description;
      } else if (!sourceContent) {
        sourceContent = meta.articleBody || description;
      }
    }

    if (platformInfo.platform === 'x' && !title) {
      const xOembed = await fetchJsonSafe(
        `https://publish.twitter.com/oembed?url=${encodeURIComponent(workingUrl)}`
      );
      if (xOembed) {
        author = xOembed.author_name || author;
        const stripped = decodeHtmlEntities(String(xOembed.html || '').replace(/<[^>]+>/g, ' '))
          .replace(/\s+/g, ' ')
          .trim();
        if (stripped) {
          title = stripped.length > 96 ? `${stripped.slice(0, 93)}...` : stripped;
          description = stripped;
          sourceContent = stripped;
        }
      }
    }
  }

  title = title.replace(/\s+/g, ' ').trim();
  if (isGenericBlockedTitle(title)) {
    metadataStatus = 'partial';
    title = buildFallbackTitle(workingUrl, platformInfo, userNote);
  }

  const remoteThumbnail = thumbnail;
  if (thumbnail && cacheCoverDir) {
    thumbnail = await cacheCoverImage(thumbnail, cacheCoverDir);
  }

  const localClass = classifyContent({
    title,
    description,
    sourceContent,
    author,
    url: workingUrl,
    note: userNote,
    platform: platformInfo.platform,
    contentType: platformInfo.contentType,
  });

  let finalTitle = title;
  let finalAuthor = author || platformInfo.domain;
  let finalSummary = localClass.summary;
  let finalDetailedSummary = localClass.detailedSummary;
  let finalCategory = localClass.category;
  let finalTags = localClass.tags;
  let takeaways = localClass.takeaways || [];
  let aiPowered = false;
  let aiError = '';

  if (useGemini) {
    const ytId =
      platformInfo.platform === 'youtube' || platformInfo.platform === 'youtube-shorts'
        ? extractYouTubeId(workingUrl)
        : null;
    const ai = await enrichWithGemini(
      {
        url: workingUrl,
        youtubeWatchUrl: ytId ? `https://www.youtube.com/watch?v=${ytId}` : '',
        platform: platformInfo.platform,
        contentType: platformInfo.contentType,
        title,
        author,
        duration,
        description,
        sourceContent,
        thumbnail,
        remoteThumbnail,
        screenshotDataUrl,
        metadataStatus,
      },
      userNote
    );
    if (ai && !ai._error) {
      aiPowered = true;
      if (ai.title) finalTitle = ai.title;
      if (ai.author && (!author || author === platformInfo.domain)) finalAuthor = ai.author;
      if (ai.summary) finalSummary = ai.summary;
      if (ai.detailedSummary) finalDetailedSummary = ai.detailedSummary;
      if (ai.category) finalCategory = ai.category;
      if (ai.tags?.length) finalTags = ai.tags;
      if (ai.takeaways?.length) takeaways = ai.takeaways;
      if (screenshotDataUrl) metadataStatus = 'complete';
    } else if (ai?._error) {
      aiError = ai._error;
    }
  }

  // If social link blocked cover extraction, use user's compressed screenshot as cover art
  if (!thumbnail && screenshotDataUrl) {
    thumbnail = screenshotDataUrl;
  }

  return {
    url: workingUrl,
    platform: platformInfo.platform,
    contentType: platformInfo.contentType,
    domain: platformInfo.domain,
    title: finalTitle,
    summary: finalSummary,
    detailedSummary: finalDetailedSummary,
    rawDescription: description.slice(0, 1500),
    sourceContent: sourceContent.slice(0, 4500),
    author: finalAuthor,
    thumbnail,
    embedUrl,
    duration,
    category: finalCategory,
    tags: finalTags,
    takeaways,
    notes: userNote || '',
    metadataStatus,
    aiPowered,
    aiError,
  };
}

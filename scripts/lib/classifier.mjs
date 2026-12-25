import { CATEGORIES, CATEGORY_IDS } from './categories.mjs';

const DOMAIN_HINTS = [
  { pattern: /(github\.com|stackoverflow\.com|dev\.to|vercel\.com|react\.dev|mdn|npmjs\.com|news\.ycombinator\.com)/i, category: 'coding-dev', boost: 4 },
  { pattern: /(openai\.com|anthropic\.com|deepmind|huggingface\.co|arxiv\.org|ai\.google)/i, category: 'ai-tech', boost: 4 },
  { pattern: /(dribbble\.com|behance\.net|awwwards\.com|figma\.com|framer\.com)/i, category: 'design-craft', boost: 4 },
  { pattern: /(bloomberg\.com|wsj\.com|ft\.com|hbr\.org|ycombinator\.com|forbes\.com)/i, category: 'business-finance', boost: 3 },
  { pattern: /(nature\.com|nasa\.gov|scientificamerican\.com|wikipedia\.org|ted\.com)/i, category: 'science-ideas', boost: 3 },
];

const TAG_PATTERNS = [
  { tag: 'AI', regex: /\b(ai|llm|gpt|claude|gemini|openai|agent|neural|deep learning|machine learning|เอไอ|ปัญญาประดิษฐ์)\b/i },
  { tag: 'Coding', regex: /\b(code|coding|react|typescript|python|javascript|nextjs|programming|เขียนโค้ด)\b/i },
  { tag: 'Design', regex: /\b(design|ui|ux|figma|typography|cinema|ดีไซน์|ออกแบบ)\b/i },
  { tag: 'Startup', regex: /\b(startup|founder|saas|business|ธุรกิจ|สตาร์ทอัพ)\b/i },
  { tag: 'Finance', regex: /\b(finance|invest|stock|money|wealth|การเงิน|ลงทุน|หุ้น)\b/i },
  { tag: 'Marketing', regex: /\b(marketing|brand|growth|sales|การตลาด|แบรนด์)\b/i },
  { tag: 'Productivity', regex: /\b(productivity|habit|focus|deep work|notion|พัฒนาตัวเอง|บริหารเวลา)\b/i },
  { tag: 'Psychology', regex: /\b(psychology|mindset|brain|stoic|จิตวิทยา|วิธีคิด)\b/i },
  { tag: 'Science', regex: /\b(science|physics|space|health|longevity|วิทยาศาสตร์|สุขภาพ)\b/i },
  { tag: 'Travel', regex: /\b(travel|trip|japan|tokyo|hotel|ท่องเที่ยว|ที่เที่ยว)\b/i },
  { tag: 'Food & Coffee', regex: /\b(food|recipe|cooking|coffee|cafe|อาหาร|กาแฟ|คาเฟ่)\b/i },
  { tag: 'Podcast', regex: /\b(podcast|interview|talk|ted|พอดแคสต์|สัมภาษณ์)\b/i },
  { tag: 'Tutorial', regex: /\b(tutorial|guide|how to|tips|สอน|วิธีทำ|เทคนิค|แนะนำ)\b/i },
];

export function classifyContent({
  title = '',
  description = '',
  sourceContent = '',
  author = '',
  url = '',
  note = '',
  platform = 'web',
  contentType = 'Article',
}) {
  const combined = `${title} ${description} ${sourceContent.slice(0, 1500)} ${author} ${note} ${url}`.toLowerCase();
  const scores = new Map();

  for (const cat of CATEGORIES) {
    if (cat.id === 'general-archive') continue;
    let score = 0;

    for (const kw of cat.keywords) {
      const k = kw.toLowerCase();
      if (!k) continue;
      if (/^[a-z0-9\s.-]+$/.test(k) && k.length <= 4) {
        const re = new RegExp(`(^|[^a-z0-9])${k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^a-z0-9]|$)`, 'i');
        if (re.test(combined)) {
          score += title.toLowerCase().match(re) ? 3.5 : 2;
        }
      } else if (combined.includes(k)) {
        score += title.toLowerCase().includes(k) ? 3.5 : 1.8;
      }
    }

    if (score > 0) scores.set(cat.id, score);
  }

  for (const hint of DOMAIN_HINTS) {
    if (hint.pattern.test(url)) {
      scores.set(hint.category, (scores.get(hint.category) || 0) + hint.boost);
    }
  }

  let bestCategory = 'general-archive';
  let bestScore = 0;
  for (const [catId, sc] of scores.entries()) {
    if (sc > bestScore) {
      bestScore = sc;
      bestCategory = catId;
    }
  }

  const tags = new Set();
  for (const tp of TAG_PATTERNS) {
    if (tp.regex.test(combined)) tags.add(tp.tag);
    if (tags.size >= 4) break;
  }

  const hashtagMatches = `${title} ${description} ${note}`.match(/#([a-zA-Z0-9ก-๙_]{2,24})/g) || [];
  for (const rawTag of hashtagMatches) {
    if (tags.size >= 5) break;
    const clean = rawTag.slice(1).trim();
    if (clean && !['fyp', 'foryou', 'viral', 'reels', 'shorts', 'tiktok'].includes(clean.toLowerCase())) {
      tags.add(clean);
    }
  }

  if (tags.size === 0) {
    if (contentType && contentType !== 'Article') tags.add(contentType);
    else if (platform && platform !== 'web') tags.add(platform);
    else tags.add('Bookmark');
  }

  const summary = buildSummary({ title, description, note, author, platform, contentType });
  const { detailedSummary, takeaways } = buildLocalDetailedSummary({
    title,
    description,
    sourceContent,
    note,
  });

  return {
    category: CATEGORY_IDS.includes(bestCategory) ? bestCategory : 'general-archive',
    tags: Array.from(tags).slice(0, 5),
    summary,
    detailedSummary,
    takeaways,
    confidence: bestScore >= 3 ? 'high' : bestScore > 0 ? 'medium' : 'low',
  };
}

function buildSummary({ title, description, note, author, platform, contentType }) {
  const cleanNote = (note || '').trim();
  const cleanDesc = (description || '')
    .split('\n')[0]
    .replace(/\s+/g, ' ')
    .replace(/(https?:\/\/\S+)/g, '')
    .trim();

  if (cleanNote && cleanDesc && !cleanDesc.toLowerCase().includes(cleanNote.toLowerCase())) {
    const snippet = cleanDesc.length > 160 ? `${cleanDesc.slice(0, 157).trim()}...` : cleanDesc;
    return `${cleanNote} — ${snippet}`;
  }
  if (cleanNote) return cleanNote;
  if (cleanDesc && cleanDesc.length > 20) {
    return cleanDesc.length > 200 ? `${cleanDesc.slice(0, 197).trim()}...` : cleanDesc;
  }
  const sourceLabel = author ? `โดย ${author}` : `จาก ${platform.toUpperCase()}`;
  return `${contentType} ที่บันทึกไว้เพื่อกลับมาดูภายหลัง (${sourceLabel})${title ? ` — ${title}` : ''}`;
}

function buildLocalDetailedSummary({ title, description, sourceContent, note }) {
  const cleanedSource = String(sourceContent || '')
    .replace(/(https?:\/\/\S+)/g, '')
    .replace(/\r/g, '')
    .trim();

  const cleanedDesc = String(description || '')
    .replace(/(https?:\/\/\S+)/g, '')
    .replace(/\r/g, '')
    .trim();

  // Extract chapter timestamps or bullet lines if present in YouTube descriptions
  const chapterLines = cleanedDesc
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => /^(\d{1,2}:\d{2}|[-•*]\s)/.test(l) && l.length > 8 && l.length < 130)
    .slice(0, 5);

  const takeaways = [];
  if (chapterLines.length >= 2) {
    for (const line of chapterLines.slice(0, 4)) {
      takeaways.push(line.replace(/^[-•*]\s*/, '').trim());
    }
  } else if (cleanedSource.length > 120) {
    const sentences = cleanedSource
      .split(/(?<=[.!?])\s+|\n+/)
      .map((s) => s.trim())
      .filter((s) => s.length >= 35 && s.length <= 220);
    for (const s of sentences.slice(0, 3)) {
      takeaways.push(s);
    }
  }

  const parts = [];
  if (note && note.trim()) {
    parts.push(`บันทึกย่อ: ${note.trim()}`);
  }
  if (cleanedSource.length >= 80) {
    const excerpt = cleanedSource.length > 900 ? `${cleanedSource.slice(0, 897).trim()}...` : cleanedSource;
    parts.push(excerpt);
  } else if (cleanedDesc.length >= 60) {
    const excerpt = cleanedDesc.length > 700 ? `${cleanedDesc.slice(0, 697).trim()}...` : cleanedDesc;
    parts.push(excerpt);
  } else if (title) {
    parts.push(`เนื้อหาจาก "${title}" — สามารถเขียนสรุปประเด็นสำคัญเพิ่มเติมได้ทันที หรือให้ Antigravity Agent ช่วยสรุปเนื้อหาอย่างละเอียดจากแชท`);
  }

  return {
    detailedSummary: parts.join('\n\n'),
    takeaways: takeaways.slice(0, 4),
  };
}

async function fetchThumbnailAsInlinePart(thumbnailUrl) {
  if (!thumbnailUrl || !/^https?:\/\//i.test(thumbnailUrl)) return null;
  try {
    const res = await fetch(thumbnailUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        Accept: 'image/*,*/*;q=0.8',
      },
      redirect: 'follow',
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return null;
    const ct = (res.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
    if (!ct.startsWith('image/') || ct === 'image/svg+xml') return null;
    const buf = Buffer.from(await res.arrayBuffer());
    // Keep image payload lightweight (< 1.5 MB)
    if (buf.length < 1500 || buf.length > 1_500_000) return null;
    return {
      inlineData: {
        mimeType: ct,
        data: buf.toString('base64'),
      },
    };
  } catch {
    return null;
  }
}

async function discoverLiveFlashModels(apiKey) {
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`,
      { signal: AbortSignal.timeout(5000) }
    );
    if (!res.ok) return [];
    const data = await res.json();
    const models = (data?.models || [])
      .filter(
        (m) =>
          Array.isArray(m.supportedGenerationMethods) &&
          m.supportedGenerationMethods.includes('generateContent') &&
          /gemini.*flash/i.test(m.name || '') &&
          !/audio|tts|image|embedding|aqa|robotics/i.test(m.name || '')
      )
      .map((m) => String(m.name).replace(/^models\//, ''));
    // Prefer newest version numbers first
    return models.sort((a, b) => b.localeCompare(a)).slice(0, 4);
  } catch {
    return [];
  }
}

export async function enrichWithGemini(metadata, userNote = '') {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return { _error: 'ไม่พบ GEMINI_API_KEY ใน Environment Variables' };

  const categoryList = CATEGORIES.map((c) => `${c.id} (${c.name} / ${c.nameTh})`).join(', ');
  const contentSnippet = String(metadata.sourceContent || metadata.description || '').slice(0, 6000);

  const prompt = `You are a world-class editorial curator for a personal Knowledge Library ("WatchLater Athenaeum").
Analyze this saved video/post/article using ALL available signals: the Title, Author/Channel, Transcript or Article Body, User Note, AND the attached cover thumbnail image (if provided — read any text, logos, diagrams, or visual subjects shown on the thumbnail!).

CRITICAL RULES:
- COMPLETELY IGNORE sponsor segments, affiliate links (e.g., Shopee, Hostinger, gear lists, donation links, contact info, channel promo boilerplate) and generic platform slogans (e.g., "Enjoy the videos and music you love"). Never include them in summary or takeaways.
- Write natural, insightful, editorial-grade Thai (keep technical terms in English where natural, e.g., Front-End, AI Agents, Neural Network, 3D Web).
- If no transcript was available and the description is empty or mostly links, rely thoughtfully on the Title, Channel specialty, and visual details from the thumbnail image — and be honest without inventing fabricated facts.

Return ONLY valid JSON (no markdown fences) with keys:
- "title": clean concise title (keep original language if clear, strip clickbait spam or platform suffixes like "| YouTube")
- "summary": concise, engaging 1-2 sentence overview in Thai (max 210 chars) for the library card preview
- "detailedSummary": well-structured Thai content summary (2-3 crisp paragraphs, ~350-750 chars) explaining what the video/post/article teaches or showcases
- "category": one of [${categoryList}] — return ONLY the exact category id string
- "tags": array of 3 to 4 clean, specific topic tags (never generic tags like "Video" or sponsor names)
- "takeaways": array of 3 to 4 crisp Thai bullet points summarizing the core insights or highlights

Input:
URL: ${metadata.url}
Platform: ${metadata.platform} (${metadata.contentType})
Raw Title: ${metadata.title}
Author / Channel: ${metadata.author || 'Unknown'}
Duration: ${metadata.duration || 'Unknown'}
Raw Description: ${(metadata.description || '').slice(0, 1500)}
Extracted Transcript / Article Content: ${contentSnippet}
User Note: ${userNote || ''}`;

  const parts = [{ text: prompt }];
  const imagePart = await fetchThumbnailAsInlinePart(metadata.remoteThumbnail || metadata.thumbnail);
  if (imagePart) {
    parts.push(imagePart);
  }

  const tried = new Set();
  const initialModels = ['gemini-3.8-flash', 'gemini-flash-latest', 'gemini-2.5-flash'];
  const errors = [];

  async function tryModel(model) {
    if (!model || tried.has(model)) return null;
    tried.add(model);
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts }],
            generationConfig: { responseMimeType: 'application/json', temperature: 0.25 },
          }),
          signal: AbortSignal.timeout(18000),
        }
      );

      if (!res.ok) {
        const errBody = await res.text().catch(() => '');
        let errMsg = `HTTP ${res.status}`;
        try {
          const j = JSON.parse(errBody);
          if (j?.error?.message) errMsg = `HTTP ${res.status}: ${j.error.message}`;
        } catch {
          // keep status
        }
        errors.push(`${model}: ${errMsg}`);
        return null;
      }

      const data = await res.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawText) {
        errors.push(`${model}: empty response`);
        return null;
      }

      const cleanJson = rawText.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
      const parsed = JSON.parse(cleanJson);
      return {
        title: typeof parsed.title === 'string' && parsed.title.trim() ? parsed.title.trim() : metadata.title,
        summary: typeof parsed.summary === 'string' && parsed.summary.trim() ? parsed.summary.trim() : undefined,
        detailedSummary:
          typeof parsed.detailedSummary === 'string' && parsed.detailedSummary.trim()
            ? parsed.detailedSummary.trim()
            : undefined,
        category: CATEGORY_IDS.includes(parsed.category) ? parsed.category : undefined,
        tags: Array.isArray(parsed.tags) ? parsed.tags.map(String).slice(0, 5) : undefined,
        takeaways: Array.isArray(parsed.takeaways) ? parsed.takeaways.map(String).slice(0, 5) : undefined,
      };
    } catch (err) {
      errors.push(`${model}: ${err?.message || 'network/parse error'}`);
      return null;
    }
  }

  for (const model of initialModels) {
    const result = await tryModel(model);
    if (result) return result;
  }

  // Auto-discover any live Flash models on this API key if hardcoded names changed
  const discovered = await discoverLiveFlashModels(apiKey);
  for (const model of discovered) {
    const result = await tryModel(model);
    if (result) return result;
  }

  return { _error: errors.join(' | ').slice(0, 320) || 'Gemini API call failed' };
}

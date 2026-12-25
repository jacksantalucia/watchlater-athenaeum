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

export async function enrichWithGemini(metadata, userNote = '') {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  const categoryList = CATEGORIES.map((c) => `${c.id} (${c.name} / ${c.nameTh})`).join(', ');
  const contentSnippet = String(metadata.sourceContent || metadata.description || '').slice(0, 5500);

  const prompt = `You are a curator for a personal Knowledge Library ("WatchLater Athenaeum").
Analyze this saved video/post/article and its extracted transcript or body content, then return ONLY valid JSON (no markdown fences) with keys:
- "title": clean concise title (keep original language if clear, remove platform suffixes like "| YouTube")
- "summary": concise 1-2 sentence overview in Thai (max 190 chars) for the library card preview
- "detailedSummary": well-structured Thai summary (2-3 crisp paragraphs, ~350-700 chars) explaining the actual content, core ideas, and lessons inside the video/post/article
- "category": one of [${categoryList}] — return ONLY the category id string
- "tags": array of 2 to 4 concise topic tags
- "takeaways": array of 3 to 4 crisp Thai bullet points summarizing the key insights or actionable steps from the content

Input:
URL: ${metadata.url}
Platform: ${metadata.platform} (${metadata.contentType})
Raw Title: ${metadata.title}
Author: ${metadata.author || 'Unknown'}
Raw Description: ${(metadata.description || '').slice(0, 1200)}
Extracted Transcript / Body Content: ${contentSnippet}
User Note: ${userNote || ''}`;

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: 'application/json', temperature: 0.25 },
        }),
        signal: AbortSignal.timeout(12000),
      }
    );
    if (!res.ok) return null;
    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) return null;
    const parsed = JSON.parse(text);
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
  } catch {
    return null;
  }
}

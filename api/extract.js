import { extractLinkMetadata } from '../scripts/lib/extractor.mjs';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  // Quick health check: GET /api/extract
  if (req.method === 'GET') {
    res.status(200).json({
      ok: true,
      service: 'watchlater-extract',
      hasGeminiKey: Boolean(process.env.GEMINI_API_KEY),
    });
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'Method not allowed' });
    return;
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
    if (!body.url) {
      res.status(400).json({ ok: false, error: 'Missing url' });
      return;
    }

    const data = await extractLinkMetadata(body.url, {
      userNote: body.note || '',
      cacheCoverDir: null,
      useGemini: true,
    });

    res.status(200).json({ ok: true, data });
  } catch (err) {
    res.status(500).json({ ok: false, error: err?.message || 'Extraction failed' });
  }
}

import { discoverLiveFlashModels } from '../scripts/lib/classifier.mjs';
import { extractLinkMetadata } from '../scripts/lib/extractor.mjs';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  // Quick health check: GET /api/extract (add ?diag=1 to list live flash models)
  if (req.method === 'GET') {
    const hasGeminiKey = Boolean(process.env.GEMINI_API_KEY);
    const showDiag = String(req.url || '').includes('diag=1');
    const flashModels = hasGeminiKey && showDiag
      ? await discoverLiveFlashModels(process.env.GEMINI_API_KEY)
      : undefined;
    res.status(200).json({
      ok: true,
      service: 'watchlater-extract',
      hasGeminiKey,
      ...(flashModels ? { flashModels } : {}),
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
      screenshotDataUrl: body.screenshotDataUrl || '',
      cacheCoverDir: null,
      useGemini: true,
    });

    res.status(200).json({ ok: true, data });
  } catch (err) {
    res.status(500).json({ ok: false, error: err?.message || 'Extraction failed' });
  }
}

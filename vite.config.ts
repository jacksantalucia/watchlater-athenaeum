import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { extractLinkMetadata } from './scripts/lib/extractor.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LIBRARY_PATH = path.join(__dirname, 'public', 'data', 'library.json');
const COVERS_DIR = path.join(__dirname, 'public', 'covers');

function readRequestBody(req: any): Promise<string> {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk: Buffer) => {
      data += chunk.toString();
      if (data.length > 5_000_000) reject(new Error('Payload too large'));
    });
    req.on('end', () => resolve(data));
    req.on('error', reject);
  });
}

function localApiPlugin() {
  return {
    name: 'watchlater-local-api',
    configureServer(server: any) {
      server.middlewares.use('/api/extract', async (req: any, res: any, next: any) => {
        if (req.method !== 'POST') return next();
        try {
          const raw = await readRequestBody(req);
          const body = JSON.parse(raw || '{}');
          if (!body.url) {
            res.statusCode = 400;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ ok: false, error: 'Missing url' }));
            return;
          }
          const metadata = await extractLinkMetadata(body.url, {
            userNote: body.note || '',
            screenshotDataUrl: body.screenshotDataUrl || '',
            cacheCoverDir: COVERS_DIR,
            useGemini: true,
          });
          res.statusCode = 200;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ ok: true, data: metadata }));
        } catch (err: any) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ ok: false, error: err?.message || 'Extract failed' }));
        }
      });

      server.middlewares.use('/api/library', async (req: any, res: any, next: any) => {
        if (req.method === 'GET') {
          try {
            const raw = await fs.readFile(LIBRARY_PATH, 'utf-8');
            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/json');
            res.end(raw);
          } catch {
            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ version: 1, updatedAt: new Date().toISOString(), items: [] }));
          }
          return;
        }
        if (req.method === 'PUT') {
          try {
            const raw = await readRequestBody(req);
            const body = JSON.parse(raw || '{}');
            if (!Array.isArray(body.items)) {
              res.statusCode = 400;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ ok: false, error: 'items must be an array' }));
              return;
            }
            const payload = {
              version: 1,
              updatedAt: new Date().toISOString(),
              items: body.items,
            };
            await fs.mkdir(path.dirname(LIBRARY_PATH), { recursive: true });
            await fs.writeFile(LIBRARY_PATH, `${JSON.stringify(payload, null, 2)}\n`, 'utf-8');
            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ ok: true, updatedAt: payload.updatedAt }));
          } catch (err: any) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ ok: false, error: err?.message || 'Save failed' }));
          }
          return;
        }
        next();
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  if (env.GEMINI_API_KEY && !process.env.GEMINI_API_KEY) {
    process.env.GEMINI_API_KEY = env.GEMINI_API_KEY;
  }
  return {
    base: process.env.GITHUB_PAGES === 'true' ? './' : '/',
    plugins: [react(), tailwindcss(), localApiPlugin()],
    server: {
      host: true,
      port: 5173,
    },
  };
});

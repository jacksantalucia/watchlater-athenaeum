---
description: WatchLater Athenaeum curator rules for auto-ingesting shared links from chat into the Knowledge Library.
---

# WatchLater Athenaeum — Workspace Agent Rules

This workspace is the user's personal **WatchLater Knowledge Library ("Athenaeum")**.

## Automatic Link Ingestion Behavior

Whenever the user sends a message containing one or more URLs from social media or the web (YouTube, YouTube Shorts, TikTok, Instagram Reels/Posts, Facebook Reels/Videos/Posts, X/Twitter, blogs, articles, or documentation) — unless they are explicitly asking to debug or modify code — **immediately treat it as a request to curate and save those links into the WatchLater library** by reading and following `.agents/skills/watch-later-curator/SKILL.md`.

## Key Curator Principles

1. **Zero Friction**: Do not ask unnecessary confirmation questions before saving a link. Extract metadata, cache the cover image locally in `public/covers/`, classify intelligently, save to `public/data/library.json`, and present a clean Thai summary of what was archived.
2. **Editorial Quality & Content Summary**: Use your AI judgment — reading the extracted `sourceContent` (YouTube transcript, full video description, or article body) — to craft a clear, scannable `title`, a concise 1–2 sentence Thai overview (`summary`), a rich 2–3 paragraph Thai **content breakdown (`detailedSummary`)** capturing what is actually taught/discussed inside the video or post, 3–4 key `takeaways`, accurate shelf `category`, and 2–4 clean `tags`.
3. **Locked Social Links (Facebook / Instagram)**: If `scripts/ingest.mjs --extract-only` returns `metadataStatus: "partial"` (because Facebook/IG returned a login wall), combine any caption/note the user included with the link (or use web search for public posts/creators) to infer the best title and category, and let the user know gently if they want to add a quick 1-line note for better accuracy.
4. **Preserve User Data**: Never overwrite or delete existing non-demo entries in `public/data/library.json` unless explicitly asked. Always deduplicate by normalized URL via `scripts/ingest.mjs`.
5. **Cloud Sync Reminder**: If a git remote is configured and the user asks to publish/sync online, commit `public/data/library.json` and `public/covers/` so Vercel / GitHub Pages updates automatically.

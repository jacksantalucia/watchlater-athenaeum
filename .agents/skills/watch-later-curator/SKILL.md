---
name: watch-later-curator
description: >-
  Curates, extracts metadata from, caches cover art for, auto-categorizes, and saves
  shared links (YouTube, Shorts, TikTok, Instagram Reels/Posts, Facebook, X, and web
  articles) into the WatchLater Athenaeum knowledge library (public/data/library.json).
  Activate whenever the user pastes one or more links to save, asks to organize or
  re-categorize saved items, or wants to manage their WatchLater library.
---

# WatchLater Curator Skill

Follow this workflow whenever the user pastes link(s) to archive into their WatchLater library.

## Canonical Library Shelves (`category` IDs)

Always choose the single best-matching category ID from this list:

- `ai-tech` — AI & Technology (AI และเทคโนโลยี)
- `coding-dev` — Coding & Engineering (เขียนโค้ดและวิศวกรรม)
- `business-finance` — Business & Finance (ธุรกิจและการเงิน)
- `design-craft` — Design & Craft (ดีไซน์และความคิดสร้างสรรค์)
- `mindset-productivity` — Mindset & Productivity (พัฒนาตัวเองและวิธีคิด)
- `science-ideas` — Science & Knowledge (วิทยาศาสตร์และความรู้)
- `lifestyle-culture` — Lifestyle & Culture (ไลฟ์สไตล์ อาหาร และท่องเที่ยว)
- `media-inspiration` — Media & Inspiration (บันเทิงและแรงบันดาลใจ)
- `general-archive` — General Archive (คลังความรู้ทั่วไป — use only if no other shelf fits)

## Step-by-Step Workflow

### Step 1: Extract Metadata & Cache Cover Image
For each URL pasted by the user, run the extractor in preview mode so cover images are downloaded and cached in `public/covers/` (preventing expiring CDN links from TikTok/IG/FB):

```powershell
node scripts/ingest.mjs --extract-only --url "<URL>"
```

If the user pasted multiple URLs at once, pass all of them:

```powershell
node scripts/ingest.mjs --extract-only "<URL_1>" "<URL_2>"
```

If the user pasted captions or notes alongside the URL, pass `--note "<user caption>"`.

### Step 2: Enrich with AI Editorial Curation & Content Summary
Inspect the JSON returned by Step 1 (`title`, `rawDescription`, `sourceContent` [YouTube transcript / full article text / post caption], `author`, `platform`, `contentType`, `thumbnail`, `embedUrl`, `duration`, `metadataStatus`).

Using the extracted `sourceContent` / metadata AND any text the user sent in chat, craft an enriched entry:
- `title`: Clean, compelling title (remove `| YouTube`, `on Instagram`, excessive hashtags).
- `summary`: Crisp 1–2 sentence Thai overview (รายละเอียดเบื้องต้นบนการ์ด) explaining what this video/post/article is about.
- `detailedSummary`: **Well-structured Thai content summary (สรุปเนื้อหาภายในวิดีโอ / โพสต์)** — 2–3 readable paragraphs summarizing the core concepts, storyline, steps, or arguments inside the video/post/article so the user can review the knowledge quickly without even opening the link first!
- `category`: Best shelf ID from the canonical list above.
- `tags`: 2–4 clean topic tags (e.g., `["AI Agents", "Workflow", "Tutorial"]`).
- `takeaways`: 3–4 concise Thai bullet points summarizing the key insights or actionable steps covered.
- `notes`: Preserve any personal note the user wrote.

If `metadataStatus === "partial"` (common for private/login-walled Facebook or Instagram posts) and no user caption was provided:
- Save the item immediately with the best available metadata (do not fail or block).
- In your reply, ask if the user wants to drop a 1-line description or paste the caption so you can write a richer content summary (`detailedSummary`).

### Step 3: Upsert into `public/data/library.json`
Save the curated item(s) cleanly using `scripts/ingest.mjs`:

```powershell
node scripts/ingest.mjs --url "<URL>" --title "<Title>" --summary "<Short card summary>" --detailed-summary "<Multi-paragraph Thai content summary>" --category "<category-id>" --tags "Tag1,Tag2,Tag3" --takeaways "ประเด็นที่ 1|ประเด็นที่ 2|ประเด็นที่ 3" --note "<optional note>" --via agent
```

Or for batch / complex fields (preserving cached `thumbnail`, `embedUrl`, `author`), write a temporary JSON payload or pass `--upsert-json` directly to `node scripts/ingest.mjs`.

### Step 4: Respond Concisely to the User
Confirm the saved item(s) in Thai with a sleek summary:
- **ชื่อเรื่อง (Title)** + **Catalogue ID** (e.g. `VOL. 010`)
- **หมวดหมู่ (Shelf)** + **แท็ก (Tags)**
- **แพลตฟอร์ม (Platform)**
- **สรุปย่อ (Summary)**
- Remind the user if they want to push updates to their live online site (Vercel / GitHub Pages).

## Other Library Maintenance Commands
- **Remove Demo Items**: Filter out items with `"isDemo": true` from `public/data/library.json`.
- **Re-categorize / Edit**: Update the matching item in `public/data/library.json` by `id` or `catalogueId`.

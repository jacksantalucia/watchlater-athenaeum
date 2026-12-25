# ATHENAEUM — WatchLater Midnight Knowledge Library + Antigravity Curator Agent

ห้องสมุดคลังความรู้ส่วนตัวสไตล์ **Dark Study / Cinematic Midnight Library** พร้อม **Antigravity Curator Agent** ที่ให้คุณกด Copy / Share ลิงก์จาก Facebook, Instagram Reels, TikTok, YouTube, YouTube Shorts, X และเว็บไซต์ต่างๆ มาวางเก็บไว้ แล้วดึงหน้าปก หัวข้อ รายละเอียด พร้อมแยกหมวดหมู่ให้อัตโนมัติ

---

## วิธีใช้งาน (2 ช่องทาง)

### 1. โยนลิงก์เข้าแชท Antigravity โดยตรง (ทั้งคอมและมือถือ)
ในโปรเจกต์นี้มี `AGENTS.md` และ `.agents/skills/watch-later-curator/SKILL.md` ติดตั้งไว้เรียบร้อยแล้ว:
- แค่ **วางลิงก์** (1 ลิงก์ หรือหลายลิงก์พร้อมกัน พร้อมแคปชัน/โน้ตสั้นๆ ก็ได้) ลงในแชท Antigravity ของโฟลเดอร์นี้
- Agent จะรัน `scripts/ingest.mjs` เพื่อดึงข้อมูลหน้าปก (พร้อมเซฟรูปปกเก็บไว้ใน `public/covers/` เพื่อกันลิงก์รูปจาก Social Media หมดอายุ), วิเคราะห์เนื้อหา, แยกหมวดหมู่, สร้างสรุปย่อภาษาไทย และอัปเดตลง `public/data/library.json` ให้อัตโนมัติ

### 2. เพิ่มลิงก์ผ่านหน้าเว็บ WatchLater โดยตรง
- กดปุ่ม **"+ เพิ่มลิงก์"** มุมขวาบนของหน้าเว็บ (รองรับทั้งวางทีละลิงก์พร้อม Live Preview และวางหลายลิงก์พร้อมกัน)
- รองรับ **PWA Web Share Target**: เมื่อ Deploy ขึ้น Vercel แล้วกด "Add to Home Screen" บนมือถือ สามารถกดแชร์ลิงก์เข้าหน้าเว็บได้ทันที

---

## การรันในเครื่อง (Local Development)

```powershell
npm.cmd install
npm.cmd run dev
```
เปิดเบราว์เซอร์ไปที่ `http://localhost:5173` (ในโหมด dev การเพิ่ม/แก้ไขบนหน้าเว็บจะบันทึกลงไฟล์ `public/data/library.json` โดยตรง ซิงก์กับ Antigravity Agent ทันที)

---

## การ Deploy ออนไลน์ (เปิดดูได้ทุกที่จากมือถือและคอม)

### แนะนำ: Deploy ขึ้น Vercel (รองรับ `/api/extract` ดึงข้อมูลลิงก์สดๆ บนเว็บได้!)
1. อัปโหลดโฟลเดอร์นี้ขึ้น GitHub repository ของคุณ
2. เข้า [vercel.com](https://vercel.com) -> **Add New Project** -> เลือก repository นี้แล้วกด **Deploy**
3. *(ตัวเลือกเสริมเพื่อให้ AI สรุปและจัดหมวดบนหน้าเว็บฉลาดยิ่งขึ้น)*: เพิ่ม Environment Variable ชื่อ `GEMINI_API_KEY` ใน Vercel Project Settings

### ทางเลือก: Deploy ขึ้น GitHub Pages
- โปรเจกต์มี `.github/workflows/deploy.yml` เตรียมไว้แล้ว เพียง Push ขึ้น branch `main` และเปิด **Settings -> Pages -> Source: GitHub Actions** ใน GitHub repository

---

## โครงสร้างสำคัญ
- `AGENTS.md` — กฎการทำงานของ Antigravity Agent ในโปรเจกต์นี้
- `.agents/skills/watch-later-curator/SKILL.md` — สกิลสำหรับดึงข้อมูล แคชรูปปก และจัดหมวดหมู่ลิงก์
- `scripts/ingest.mjs` — CLI สำหรับดึงข้อมูลและบันทึกลิงก์ลงคลัง
- `api/extract.js` — Vercel Serverless Function สำหรับดึง Metadata ออนไลน์
- `public/data/library.json` — ฐานข้อมูลคลังความรู้หลัก
- `public/covers/` — โฟลเดอร์เก็บรูปปกที่แคชไว้กันลิงก์หมดอายุ

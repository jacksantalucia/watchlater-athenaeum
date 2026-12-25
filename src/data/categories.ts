import type { CategoryId, CategoryMeta } from '../types/library';

export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'ai-tech',
    name: 'AI & Technology',
    nameTh: 'AI และเทคโนโลยี',
    subtitle: 'Artificial intelligence, future tech, agents & digital breakthroughs',
    accent: '#D6A85E',
    icon: 'Sparkles',
  },
  {
    id: 'coding-dev',
    name: 'Coding & Engineering',
    nameTh: 'เขียนโค้ดและวิศวกรรม',
    subtitle: 'Software craft, modern web architecture & engineering workflows',
    accent: '#7BA7BC',
    icon: 'Code2',
  },
  {
    id: 'business-finance',
    name: 'Business & Finance',
    nameTh: 'ธุรกิจและการเงิน',
    subtitle: 'Strategy, startups, investing, brand building & markets',
    accent: '#C9965B',
    icon: 'Briefcase',
  },
  {
    id: 'design-craft',
    name: 'Design & Craft',
    nameTh: 'ดีไซน์และความคิดสร้างสรรค์',
    subtitle: 'Cinema, architecture, UI/UX, typography & visual storytelling',
    accent: '#C78A8A',
    icon: 'Palette',
  },
  {
    id: 'mindset-productivity',
    name: 'Mindset & Productivity',
    nameTh: 'พัฒนาตัวเองและวิธีคิด',
    subtitle: 'Mental models, deep work, psychology & lifelong learning',
    accent: '#88B397',
    icon: 'Compass',
  },
  {
    id: 'science-ideas',
    name: 'Science & Knowledge',
    nameTh: 'วิทยาศาสตร์และความรู้',
    subtitle: 'Physics, history, neuroscience, health & deep documentaries',
    accent: '#9A8CC7',
    icon: 'Atom',
  },
  {
    id: 'lifestyle-culture',
    name: 'Lifestyle & Culture',
    nameTh: 'ไลฟ์สไตล์ อาหาร และท่องเที่ยว',
    subtitle: 'Culinary craft, travel guides, coffee culture & living well',
    accent: '#D4956A',
    icon: 'Coffee',
  },
  {
    id: 'media-inspiration',
    name: 'Media & Inspiration',
    nameTh: 'บันเทิงและแรงบันดาลใจ',
    subtitle: 'Podcasts, interviews, essays, film & cultural gems',
    accent: '#B695C0',
    icon: 'Film',
  },
  {
    id: 'general-archive',
    name: 'General Archive',
    nameTh: 'คลังความรู้ทั่วไป',
    subtitle: 'Curated bookmarks, references & miscellaneous discoveries',
    accent: '#9C968B',
    icon: 'Bookmark',
  },
];

export const CATEGORY_MAP: Record<CategoryId, CategoryMeta> = Object.fromEntries(
  CATEGORIES.map((c) => [c.id, c])
) as Record<CategoryId, CategoryMeta>;

export function getCategoryMeta(id: CategoryId): CategoryMeta {
  return CATEGORY_MAP[id] || CATEGORY_MAP['general-archive'];
}

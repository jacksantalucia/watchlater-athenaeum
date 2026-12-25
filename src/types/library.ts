export type PlatformId =
  | 'youtube'
  | 'youtube-shorts'
  | 'tiktok'
  | 'instagram'
  | 'facebook'
  | 'threads'
  | 'x'
  | 'web';

export type CategoryId =
  | 'ai-tech'
  | 'coding-dev'
  | 'business-finance'
  | 'design-craft'
  | 'mindset-productivity'
  | 'science-ideas'
  | 'lifestyle-culture'
  | 'media-inspiration'
  | 'general-archive';

export type WatchStatus = 'unwatched' | 'watching' | 'watched';

export interface LibraryItem {
  id: string;
  catalogueId: string;
  url: string;
  platform: PlatformId;
  contentType: string;
  domain?: string;
  title: string;
  summary: string;
  detailedSummary?: string;
  sourceContent?: string;
  author: string;
  thumbnail: string;
  embedUrl?: string;
  category: CategoryId;
  tags: string[];
  takeaways?: string[];
  notes?: string;
  duration?: string;
  status: WatchStatus;
  isFavorite: boolean;
  isFeatured?: boolean;
  isDemo?: boolean;
  addedAt: string;
  updatedAt?: string;
  addedVia?: 'agent' | 'web' | 'share' | 'import';
}

export interface LibraryDocument {
  version: number;
  updatedAt: string;
  items: LibraryItem[];
}

export interface CategoryMeta {
  id: CategoryId;
  name: string;
  nameTh: string;
  subtitle: string;
  accent: string;
  icon: string;
}

export interface ExtractedMetadata {
  url: string;
  platform: PlatformId;
  contentType: string;
  domain: string;
  title: string;
  summary: string;
  detailedSummary?: string;
  rawDescription?: string;
  sourceContent?: string;
  author: string;
  thumbnail: string;
  embedUrl?: string;
  duration?: string;
  category: CategoryId;
  tags: string[];
  takeaways?: string[];
  notes?: string;
  metadataStatus?: 'complete' | 'partial';
  aiPowered?: boolean;
  aiError?: string;
}

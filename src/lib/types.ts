export interface SiteImageEntry {
  url: string;
  alt: string;
  defaultUrl: string;
  label: string;
}

export interface SlideItem {
  id: string;
  titleEn: string;
  titleHi: string;
  subtitleEn: string;
  subtitleHi: string;
  imageUrl: string;
  ctaLabelEn: string;
  ctaLabelHi: string;
  ctaLink: string;
  sortOrder: number;
  active?: number | boolean;
}

export interface GalleryItem {
  id: string;
  imageUrl: string;
  captionEn: string;
  captionHi: string;
  sortOrder: number;
}

export interface ProductItem {
  id: string;
  slug: string;
  category: string;
  nameEn: string;
  nameHi: string;
  descriptionEn: string;
  descriptionHi: string;
  price: number;
  stock: number;
  featured: boolean;
  active: boolean;
  certified: boolean;
  imageUrl: string;
  gallery: string[];
  metadata?: Record<string, unknown>;
}

export interface YagyaItem {
  id: string;
  slug: string;
  groupName: string;
  nameEn: string;
  nameHi: string;
  descriptionEn: string;
  descriptionHi: string;
  price: number;
  durationEn: string;
  durationHi: string;
  modes: string[];
  samagriEn: string[];
  samagriHi: string[];
  benefitsEn: string[];
  benefitsHi: string[];
  faq?: Array<{ qEn: string; qHi: string; aEn: string; aHi: string }>;
  imageUrl: string;
  featured: boolean;
  active: boolean;
}

export interface FaqItem {
  id: string;
  questionEn: string;
  questionHi: string;
  answerEn: string;
  answerHi: string;
  sortOrder: number;
}

export interface TestimonialItem {
  id: string;
  name: string;
  city: string;
  quoteEn: string;
  quoteHi: string;
  photoUrl: string;
  sortOrder: number;
}

export interface LeadItem {
  id: string;
  reference: string;
  type: string;
  name: string;
  phone: string;
  details: Record<string, unknown>;
  status: 'new' | 'contacted' | 'confirmed' | 'completed' | 'cancelled';
  createdAt: string;
}

export interface CityResult {
  label: string;
  name: string;
  lat: number;
  lon: number;
  timezone: string;
  tzOffsetMinutes: number;
}

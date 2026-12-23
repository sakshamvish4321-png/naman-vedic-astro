import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { pickLocalized, translate, type Lang, type TranslationKeys } from '../i18n';
import { apiFetch } from '../lib/api';
import type { FaqItem, GalleryItem, ProductItem, SiteImageEntry, SlideItem, TestimonialItem, YagyaItem } from '../lib/types';

interface AppContextValue {
  lang: Lang;
  hasChosenLang: boolean;
  setLang: (l: Lang) => void;
  t: (key: TranslationKeys) => string;
  loc: (enVal: string, hiVal?: string) => string;
  settings: Record<string, string>;
  siteImages: Record<string, SiteImageEntry>;
  slides: SlideItem[];
  gallery: GalleryItem[];
  faqs: FaqItem[];
  testimonials: TestimonialItem[];
  featuredProducts: ProductItem[];
  featuredYagyas: YagyaItem[];
  isAdmin: boolean;
  setIsAdmin: (v: boolean) => void;
  showAdminModal: boolean;
  setShowAdminModal: (v: boolean) => void;
  loadingBootstrap: boolean;
  refreshBootstrap: () => Promise<void>;
  imgUrl: (key: string, fallback?: string) => string;
}

const AppContext = createContext<AppContextValue | null>(null);

function readInitialLang(): { lang: Lang; chosen: boolean } {
  if (typeof window === 'undefined') return { lang: 'en', chosen: false };
  try {
    const ls = window.localStorage.getItem('nva_lang');
    if (ls === 'en' || ls === 'hi' || ls === 'hinglish') return { lang: ls, chosen: true };
    const m = document.cookie.match(/(?:^|;\s*)nva_lang=(en|hi|hinglish)/);
    if (m) return { lang: m[1] as Lang, chosen: true };
  } catch {
    // ignore storage errors
  }
  return { lang: 'en', chosen: false };
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const init = readInitialLang();
  const [lang, setLangState] = useState<Lang>(init.lang);
  const [hasChosenLang, setHasChosenLang] = useState<boolean>(init.chosen);
  const [settings, setSettings] = useState<Record<string, string>>({
    siteName: 'Naman Vedic Astro',
    astrologerName: 'Swami Naman Maharaj Ji Jyotish',
    phone: '9935391671',
    whatsapp: '919935391671',
  });
  const [siteImages, setSiteImages] = useState<Record<string, SiteImageEntry>>({});
  const [slides, setSlides] = useState<SlideItem[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>([]);
  const [featuredProducts, setFeaturedProducts] = useState<ProductItem[]>([]);
  const [featuredYagyas, setFeaturedYagyas] = useState<YagyaItem[]>([]);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [showAdminModal, setShowAdminModal] = useState<boolean>(false);
  const [loadingBootstrap, setLoadingBootstrap] = useState<boolean>(true);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    setHasChosenLang(true);
    try {
      window.localStorage.setItem('nva_lang', l);
      document.cookie = `nva_lang=${l}; path=/; max-age=31536000; SameSite=Lax`;
      document.documentElement.lang = l === 'hi' ? 'hi' : 'en';
    } catch {
      // ignore
    }
  }, []);

  const refreshBootstrap = useCallback(async () => {
    try {
      const data = await apiFetch<{
        settings: Record<string, string>;
        siteImages: Record<string, SiteImageEntry>;
        slides: SlideItem[];
        gallery: GalleryItem[];
        faqs: FaqItem[];
        testimonials: TestimonialItem[];
        featuredProducts: ProductItem[];
        featuredYagyas: YagyaItem[];
        isAdmin: boolean;
      }>('/api/bootstrap');
      setSettings(data.settings || {});
      setSiteImages(data.siteImages || {});
      setSlides(data.slides || []);
      setGallery(data.gallery || []);
      setFaqs(data.faqs || []);
      setTestimonials(data.testimonials || []);
      setFeaturedProducts(data.featuredProducts || []);
      setFeaturedYagyas(data.featuredYagyas || []);
      setIsAdmin(Boolean(data.isAdmin));
    } catch (e) {
      console.error('Bootstrap fetch error', e);
    } finally {
      setLoadingBootstrap(false);
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang === 'hi' ? 'hi' : 'en';
    refreshBootstrap();
  }, [refreshBootstrap]);

  const t = useCallback((key: TranslationKeys) => translate(lang, key), [lang]);
  const loc = useCallback((enVal: string, hiVal?: string) => pickLocalized(lang, enVal, hiVal), [lang]);
  const imgUrl = useCallback(
    (key: string, fallback = '/defaults/om.svg') => siteImages[key]?.url || fallback,
    [siteImages]
  );

  return (
    <AppContext.Provider
      value={{
        lang,
        hasChosenLang,
        setLang,
        t,
        loc,
        settings,
        siteImages,
        slides,
        gallery,
        faqs,
        testimonials,
        featuredProducts,
        featuredYagyas,
        isAdmin,
        setIsAdmin,
        showAdminModal,
        setShowAdminModal,
        loadingBootstrap,
        refreshBootstrap,
        imgUrl,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

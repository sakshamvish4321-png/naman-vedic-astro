import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, MessageCircle, Search, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PageBanner } from '../components/Layout';
import { apiFetch, buildWhatsappUrl, formatInr } from '../lib/api';
import type { ProductItem } from '../lib/types';

const CATEGORIES = ['All', 'Gemstones', 'Rudraksha', 'Mala', 'Yantra', 'Crystal Bracelets', 'Pendants', 'Rings'];

export const ShopPage: React.FC = () => {
  const { t, loc } = useApp();
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [category, setCategory] = useState('All');
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (category !== 'All') params.set('category', category);
    if (q.trim()) params.set('q', q.trim());
    apiFetch<{ products: ProductItem[] }>(`/api/products?${params.toString()}`)
      .then((res) => setProducts(res.products || []))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [category, q]);

  return (
    <div>
      <PageBanner imageKey="banner_shop" fallbackImg="/defaults/gemstones.svg" title={t('shopTitle')} subtitle={t('shopSubtitle')} />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition cursor-pointer ${
                  category === cat
                    ? 'bg-[#1B1B3A] text-white'
                    : 'bg-white border border-[rgba(255,179,0,0.4)] text-[#4A4A6A] hover:bg-[#FFF8EC]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <div className="relative w-full md:w-64 shrink-0">
            <Search className="w-4 h-4 text-[#6F6F8C] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t('searchPlaceholder')}
              className="w-full h-10 pl-9 pr-3 rounded-xl bg-white border border-[rgba(255,179,0,0.45)] text-sm"
            />
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-72 rounded-2xl bg-[#FFF3D6]/70 animate-pulse" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="rounded-2xl frosted-card p-10 text-center text-sm text-[#6F6F8C]">
            No matching remedies found.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {products.map((p) => (
              <Link key={p.id} to={`/shop/${p.slug}`} className="rounded-2xl frosted-card frosted-card-hover overflow-hidden flex flex-col">
                <div className="aspect-[4/3] bg-[#FFF8EC] overflow-hidden">
                  <img src={p.imageUrl} alt={loc(p.nameEn, p.nameHi)} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                </div>
                <div className="p-4 flex-1 flex flex-col">
                  <div className="text-xs text-[#6F6F8C]">
                    {p.category} · {p.certified ? t('statusCertified') : ''} {p.stock > 0 ? `· ${t('statusInStock')}` : `· ${t('statusOutOfStock')}`}
                  </div>
                  <h2 className="mt-1 text-base font-semibold text-[#1B1B3A]">{loc(p.nameEn, p.nameHi)}</h2>
                  <p className="mt-1 text-xs text-[#4A4A6A] line-clamp-2 flex-1">{loc(p.descriptionEn, p.descriptionHi)}</p>
                  <div className="mt-4 pt-3 border-t border-[rgba(27,27,58,0.06)] flex items-center justify-between">
                    <span className="text-base font-bold text-[#1B1B3A] tabular-nums">{formatInr(p.price)}</span>
                    <span className="text-xs font-semibold text-[#E67E00]">{t('viewDetails')} →</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams();
  const { t, loc, settings } = useApp();
  const [product, setProduct] = useState<ProductItem | null>(null);
  const [activeImg, setActiveImg] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    apiFetch<{ product: ProductItem }>(`/api/products/${slug}`)
      .then((res) => {
        setProduct(res.product);
        setActiveImg(res.product.imageUrl);
      })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return <div className="max-w-5xl mx-auto px-4 py-12"><div className="h-96 rounded-3xl bg-[#FFF3D6]/70 animate-pulse" /></div>;
  }

  if (!product) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-3xl font-bold text-[#1B1B3A]">{t('notFoundTitle')}</h1>
        <Link to="/shop" className="inline-block px-5 py-2.5 rounded-xl bg-[#FF9800] text-[#1B1B3A] text-sm font-semibold">{t('back')}</Link>
      </div>
    );
  }

  const allImgs = Array.from(new Set([product.imageUrl, ...(product.gallery || [])].filter(Boolean)));
  const waMsg = `Namaste Swami Naman Maharaj Ji, I would like to order: ${product.nameEn} (${formatInr(product.price)}). Please share certification and dispatch details.`;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <Link to="/shop" className="inline-flex items-center gap-1.5 text-sm font-medium text-[#4A4A6A] hover:text-[#1B1B3A] mb-6">
        <ArrowLeft className="w-4 h-4" />
        {t('back')} — {t('shopTitle')}
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        <div className="space-y-3">
          <div className="rounded-3xl frosted-card overflow-hidden bg-[#FFF8EC] aspect-[4/3]">
            <img src={activeImg || product.imageUrl} alt={loc(product.nameEn, product.nameHi)} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
          </div>
          {allImgs.length > 1 && (
            <div className="flex gap-2 overflow-x-auto no-scrollbar">
              {allImgs.map((img) => (
                <button
                  key={img}
                  type="button"
                  onClick={() => setActiveImg(img)}
                  className={`w-20 h-16 rounded-xl overflow-hidden border-2 shrink-0 cursor-pointer ${
                    activeImg === img ? 'border-[#FF9800]' : 'border-transparent'
                  }`}
                >
                  <img src={img} alt="" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-3xl frosted-card p-6 sm:p-8 space-y-5">
          <div className="text-xs text-[#6F6F8C] font-medium">
            {product.category} · {product.stock > 0 ? t('statusInStock') : t('statusOutOfStock')}
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1B1B3A]">
            {loc(product.nameEn, product.nameHi)}
          </h1>
          <div className="text-3xl font-bold text-[#1B1B3A] tabular-nums">{formatInr(product.price)}</div>
          {product.certified && (
            <div className="flex items-center gap-2 text-xs font-medium text-[#00695C]">
              <ShieldCheck className="w-4 h-4 text-[#00ACC1]" />
              Lab-certified spiritual item · Inspected before dispatch
            </div>
          )}
          <p className="text-sm sm:text-base text-[#4A4A6A] leading-relaxed">
            {loc(product.descriptionEn, product.descriptionHi)}
          </p>
          <a
            href={buildWhatsappUrl(settings.whatsapp || '919935391671', waMsg)}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full h-12 rounded-xl bg-gradient-to-r from-[#FF9800] to-[#FFB300] text-[#1B1B3A] font-semibold text-sm flex items-center justify-center gap-2 hover:opacity-95 shadow-sm"
          >
            <MessageCircle className="w-4 h-4" />
            {t('orderWhatsapp')}
          </a>
          <p className="text-xs text-[#6F6F8C]">{t('disclaimerShort')}</p>
        </div>
      </div>
    </div>
  );
};

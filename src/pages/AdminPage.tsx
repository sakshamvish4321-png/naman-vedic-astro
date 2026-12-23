import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Download, LogOut, MessageCircle, Plus, RotateCcw, Trash2, Upload } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { apiFetch, buildWhatsappUrl, formatInr } from '../lib/api';
import type { FaqItem, GalleryItem, LeadItem, ProductItem, SlideItem, TestimonialItem, YagyaItem } from '../lib/types';

type Tab = 'overview' | 'images' | 'products' | 'yagyas' | 'leads' | 'settings' | 'content';

interface SiteImgRow {
  key: string;
  url: string;
  defaultUrl: string;
  alt: string;
  label: string;
}

export const AdminPage: React.FC = () => {
  const { isAdmin, setIsAdmin, setShowAdminModal, refreshBootstrap, t } = useApp();
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>('overview');
  const [toast, setToast] = useState('');

  // Data states
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [recentLeads, setRecentLeads] = useState<LeadItem[]>([]);
  const [siteImgs, setSiteImgs] = useState<SiteImgRow[]>([]);
  const [slides, setSlides] = useState<SlideItem[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [yagyas, setYagyas] = useState<YagyaItem[]>([]);
  const [leads, setLeads] = useState<LeadItem[]>([]);
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>([]);

  // Filters
  const [leadStatus, setLeadStatus] = useState('all');
  const [leadSearch, setLeadSearch] = useState('');

  // Quick add forms
  const [prodForm, setProdForm] = useState({
    id: '',
    category: 'Gemstones',
    nameEn: '',
    nameHi: '',
    descriptionEn: '',
    descriptionHi: '',
    price: 1500,
    stock: 10,
    featured: false,
    certified: true,
    active: true,
    imageUrl: '/defaults/gemstones.svg',
  });
  const [yagForm, setYagForm] = useState({
    id: '',
    groupName: 'Graha Shanti',
    nameEn: '',
    nameHi: '',
    descriptionEn: '',
    descriptionHi: '',
    price: 5100,
    durationEn: '2 Hours',
    durationHi: '2 घंटे',
    imageUrl: '/defaults/havan-kund.svg',
    featured: false,
    active: true,
  });
  const [galCaption, setGalCaption] = useState({ en: '', hi: '' });
  const [faqForm, setFaqForm] = useState({ questionEn: '', questionHi: '', answerEn: '', answerHi: '' });
  const [testForm, setTestForm] = useState({ name: '', city: '', quoteEn: '', quoteHi: '', photoUrl: '' });

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const uploadImageFile = async (file: File): Promise<string> => {
    const fd = new FormData();
    fd.append('file', file);
    const res = await apiFetch<{ url: string }>('/api/admin/upload', { method: 'POST', body: fd });
    return res.url;
  };

  const loadTab = useCallback(async (activeTab: Tab) => {
    try {
      if (activeTab === 'overview') {
        const res = await apiFetch<{ counts: Record<string, number>; recentLeads: LeadItem[] }>('/api/admin/overview');
        setCounts(res.counts);
        setRecentLeads(res.recentLeads);
      } else if (activeTab === 'images') {
        const [imgR, slR, gR] = await Promise.all([
          apiFetch<{ items: SiteImgRow[] }>('/api/admin/site-images'),
          apiFetch<{ slides: SlideItem[] }>('/api/admin/slides'),
          apiFetch<{ gallery: GalleryItem[] }>('/api/admin/gallery'),
        ]);
        setSiteImgs(imgR.items);
        setSlides(slR.slides);
        setGallery(gR.gallery);
      } else if (activeTab === 'products') {
        const res = await apiFetch<{ products: ProductItem[] }>('/api/admin/products');
        setProducts(res.products);
      } else if (activeTab === 'yagyas') {
        const res = await apiFetch<{ yagyas: YagyaItem[] }>('/api/admin/yagyas');
        setYagyas(res.yagyas);
      } else if (activeTab === 'leads') {
        const res = await apiFetch<{ leads: LeadItem[] }>(
          `/api/admin/leads?status=${encodeURIComponent(leadStatus)}&q=${encodeURIComponent(leadSearch)}`
        );
        setLeads(res.leads);
      } else if (activeTab === 'settings') {
        const res = await apiFetch<{ settings: Record<string, string> }>('/api/admin/settings');
        setSettings(res.settings);
      } else if (activeTab === 'content') {
        const res = await apiFetch<{ faqs: FaqItem[]; testimonials: TestimonialItem[] }>('/api/admin/content');
        setFaqs(res.faqs);
        setTestimonials(res.testimonials);
      }
    } catch (err) {
      if (err instanceof Error && /auth/i.test(err.message)) {
        setIsAdmin(false);
        setShowAdminModal(true);
      }
    }
  }, [leadStatus, leadSearch, setIsAdmin, setShowAdminModal]);

  useEffect(() => {
    document.title = 'Admin — Naman Vedic Astro';
    if (!isAdmin) {
      setShowAdminModal(true);
      return;
    }
    loadTab(tab);
  }, [isAdmin, tab, loadTab, setShowAdminModal]);

  if (!isAdmin) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-3xl font-bold text-[#1B1B3A]">Admin Access Required</h1>
        <button
          type="button"
          onClick={() => setShowAdminModal(true)}
          className="px-6 py-2.5 rounded-xl bg-[#FF9800] text-[#1B1B3A] font-semibold text-sm cursor-pointer"
        >
          {t('login')}
        </button>
      </div>
    );
  }

  const handleLogout = async () => {
    await apiFetch('/api/admin/logout', { method: 'POST' });
    setIsAdmin(false);
    navigate('/');
  };

  const TABS: Array<[Tab, string]> = [
    ['overview', 'Overview'],
    ['images', 'Site Images'],
    ['products', 'Products'],
    ['yagyas', 'Yagya'],
    ['leads', 'Leads'],
    ['settings', 'Settings'],
    ['content', 'Content'],
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#1B1B3A]">Admin Panel</h1>
          <p className="text-xs text-[#6F6F8C]">Naman Vedic Astro — Management Console</p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="px-4 py-2 rounded-xl border border-[rgba(255,179,0,0.5)] bg-white text-xs font-semibold text-[#1B1B3A] inline-flex items-center gap-1.5 hover:bg-[#FFF8EC] cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          {t('logout')}
        </button>
      </div>

      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-[#1B1B3A] text-[#FFD54F] text-xs font-semibold shadow-xl">
          {toast}
        </div>
      )}

      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 border-b border-[rgba(255,179,0,0.3)]">
        {TABS.map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`px-4 py-2 rounded-t-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
              tab === id ? 'bg-[#1B1B3A] text-white' : 'text-[#4A4A6A] hover:bg-[#FFF8EC]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* 1. OVERVIEW */}
      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              ['Products', counts.products ?? 0],
              ['Yagya Services', counts.yagyas ?? 0],
              ['Total Leads', counts.leads ?? 0],
              ['New Leads', counts.newLeads ?? 0],
            ].map(([label, val]) => (
              <div key={String(label)} className="rounded-2xl frosted-card p-5">
                <div className="text-xs text-[#6F6F8C]">{label}</div>
                <div className="text-3xl font-bold text-[#1B1B3A] mt-1 tabular-nums">{val}</div>
              </div>
            ))}
          </div>

          <div className="rounded-2xl frosted-card p-5">
            <h2 className="font-display text-2xl font-bold text-[#1B1B3A] mb-3">Recent Leads</h2>
            {recentLeads.length === 0 ? (
              <p className="text-sm text-[#6F6F8C]">No leads yet. New consultations and Yagya bookings will appear here.</p>
            ) : (
              <div className="divide-y divide-[rgba(27,27,58,0.06)] text-sm">
                {recentLeads.map((l) => (
                  <div key={l.id} className="py-3 flex flex-wrap justify-between gap-2">
                    <div>
                      <strong>{l.name}</strong> · {l.phone} · <span className="text-[#6F6F8C]">{l.type}</span>
                    </div>
                    <div className="text-xs font-mono-num text-[#00838F]">{l.reference} · {l.status}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 2. SITE IMAGES */}
      {tab === 'images' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {siteImgs.map((slot) => (
              <div key={slot.key} className="rounded-2xl frosted-card p-4 space-y-3">
                <div className="aspect-[16/10] bg-[#FFF8EC] rounded-xl overflow-hidden border border-[rgba(255,179,0,0.25)]">
                  <img src={slot.url} alt={slot.alt} className="w-full h-full object-cover" />
                </div>
                <div className="text-xs font-semibold text-[#1B1B3A] truncate">{slot.label}</div>
                <div className="flex gap-2">
                  <label className="flex-1 h-9 rounded-lg bg-[#FF9800] text-[#1B1B3A] text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    {t('upload')}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/svg+xml"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        try {
                          const url = await uploadImageFile(file);
                          await apiFetch(`/api/admin/site-images/${slot.key}`, {
                            method: 'PUT',
                            body: JSON.stringify({ url, alt: slot.alt }),
                          });
                          notify('Image updated');
                          loadTab('images');
                          refreshBootstrap();
                        } catch (err) {
                          notify(err instanceof Error ? err.message : 'Upload failed');
                        }
                      }}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={async () => {
                      await apiFetch(`/api/admin/site-images/${slot.key}/reset`, { method: 'POST' });
                      notify('Reset to default');
                      loadTab('images');
                      refreshBootstrap();
                    }}
                    className="px-3 h-9 rounded-lg border border-[rgba(255,179,0,0.45)] text-xs font-medium text-[#4A4A6A] hover:bg-[#FFF8EC] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reset
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Hero Slides */}
          <div className="rounded-2xl frosted-card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold text-[#1B1B3A]">Hero Slides ({slides.length}/5)</h2>
              {slides.length < 5 && (
                <button
                  type="button"
                  onClick={async () => {
                    await apiFetch('/api/admin/slides', {
                      method: 'POST',
                      body: JSON.stringify({ titleEn: 'New Vedic Slide', titleHi: 'नया वैदिक बैनर', subtitleEn: '', subtitleHi: '', imageUrl: '/defaults/hero-1.svg' }),
                    });
                    loadTab('images');
                    refreshBootstrap();
                  }}
                  className="px-3 py-1.5 rounded-lg bg-[#1B1B3A] text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Slide
                </button>
              )}
            </div>
            <div className="space-y-3">
              {slides.map((s) => (
                <div key={s.id} className="p-3 rounded-xl bg-[#FFF8EC] flex flex-col sm:flex-row gap-3 items-center">
                  <img src={s.imageUrl} alt="" className="w-28 h-16 rounded-lg object-cover shrink-0" />
                  <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2 w-full">
                    <input
                      value={s.titleEn}
                      onChange={(e) => setSlides(slides.map((x) => (x.id === s.id ? { ...x, titleEn: e.target.value } : x)))}
                      placeholder="English Title"
                      className="h-9 px-2.5 rounded-lg border bg-white text-xs"
                    />
                    <input
                      value={s.titleHi}
                      onChange={(e) => setSlides(slides.map((x) => (x.id === s.id ? { ...x, titleHi: e.target.value } : x)))}
                      placeholder="Hindi Title"
                      className="h-9 px-2.5 rounded-lg border bg-white text-xs"
                    />
                  </div>
                  <div className="flex gap-1.5 shrink-0">
                    <label className="px-2.5 h-9 rounded-lg bg-white border text-xs font-medium flex items-center cursor-pointer">
                      Photo
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          const url = await uploadImageFile(file);
                          await apiFetch(`/api/admin/slides/${s.id}`, { method: 'PUT', body: JSON.stringify({ ...s, imageUrl: url }) });
                          notify('Slide image updated');
                          loadTab('images');
                          refreshBootstrap();
                        }}
                      />
                    </label>
                    <button
                      type="button"
                      onClick={async () => {
                        await apiFetch(`/api/admin/slides/${s.id}`, { method: 'PUT', body: JSON.stringify(s) });
                        notify('Slide saved');
                        refreshBootstrap();
                      }}
                      className="px-3 h-9 rounded-lg bg-[#FF9800] text-[#1B1B3A] text-xs font-semibold cursor-pointer"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await apiFetch(`/api/admin/slides/${s.id}`, { method: 'DELETE' });
                        loadTab('images');
                        refreshBootstrap();
                      }}
                      className="w-9 h-9 rounded-lg text-red-700 hover:bg-red-50 flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Gallery */}
          <div className="rounded-2xl frosted-card p-5 space-y-4">
            <h2 className="font-display text-2xl font-bold text-[#1B1B3A]">Gallery ({gallery.length})</h2>
            <div className="flex flex-wrap gap-2 items-center">
              <input placeholder="Caption (EN)" value={galCaption.en} onChange={(e) => setGalCaption({ ...galCaption, en: e.target.value })} className="h-9 px-3 rounded-lg border bg-white text-xs" />
              <input placeholder="Caption (HI)" value={galCaption.hi} onChange={(e) => setGalCaption({ ...galCaption, hi: e.target.value })} className="h-9 px-3 rounded-lg border bg-white text-xs" />
              <label className="px-4 h-9 rounded-lg bg-[#1B1B3A] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
                <Upload className="w-3.5 h-3.5" /> Add Gallery Photo
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const url = await uploadImageFile(file);
                    await apiFetch('/api/admin/gallery', {
                      method: 'POST',
                      body: JSON.stringify({ imageUrl: url, captionEn: galCaption.en, captionHi: galCaption.hi }),
                    });
                    setGalCaption({ en: '', hi: '' });
                    notify('Gallery item added');
                    loadTab('images');
                    refreshBootstrap();
                  }}
                />
              </label>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {gallery.map((g) => (
                <div key={g.id} className="rounded-xl overflow-hidden border bg-white">
                  <img src={g.imageUrl} alt="" className="w-full aspect-[4/3] object-cover" />
                  <div className="p-2 flex items-center justify-between gap-2 text-xs">
                    <span className="truncate">{g.captionEn || 'Photo'}</span>
                    <button
                      type="button"
                      onClick={async () => {
                        await apiFetch(`/api/admin/gallery/${g.id}`, { method: 'DELETE' });
                        loadTab('images');
                        refreshBootstrap();
                      }}
                      className="text-red-700 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 3. PRODUCTS */}
      {tab === 'products' && (
        <div className="space-y-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (prodForm.id) {
                await apiFetch(`/api/admin/products/${prodForm.id}`, { method: 'PUT', body: JSON.stringify(prodForm) });
                notify('Product updated');
              } else {
                await apiFetch('/api/admin/products', { method: 'POST', body: JSON.stringify(prodForm) });
                notify('Product added');
              }
              setProdForm({ id: '', category: 'Gemstones', nameEn: '', nameHi: '', descriptionEn: '', descriptionHi: '', price: 1500, stock: 10, featured: false, certified: true, active: true, imageUrl: '/defaults/gemstones.svg' });
              loadTab('products');
              refreshBootstrap();
            }}
            className="rounded-2xl frosted-card p-5 space-y-3"
          >
            <h2 className="font-display text-2xl font-bold text-[#1B1B3A]">{prodForm.id ? 'Edit Product' : 'Add Product'}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <select value={prodForm.category} onChange={(e) => setProdForm({ ...prodForm, category: e.target.value })} className="h-10 px-3 rounded-lg border bg-white text-xs">
                {['Gemstones', 'Rudraksha', 'Mala', 'Yantra', 'Crystal Bracelets', 'Pendants', 'Rings'].map((c) => <option key={c}>{c}</option>)}
              </select>
              <input required placeholder="Name (EN)" value={prodForm.nameEn} onChange={(e) => setProdForm({ ...prodForm, nameEn: e.target.value })} className="h-10 px-3 rounded-lg border bg-white text-xs" />
              <input placeholder="Name (HI)" value={prodForm.nameHi} onChange={(e) => setProdForm({ ...prodForm, nameHi: e.target.value })} className="h-10 px-3 rounded-lg border bg-white text-xs" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <textarea required placeholder="Description (EN)" value={prodForm.descriptionEn} onChange={(e) => setProdForm({ ...prodForm, descriptionEn: e.target.value })} className="p-2.5 rounded-lg border bg-white text-xs" rows={2} />
              <textarea placeholder="Description (HI)" value={prodForm.descriptionHi} onChange={(e) => setProdForm({ ...prodForm, descriptionHi: e.target.value })} className="p-2.5 rounded-lg border bg-white text-xs" rows={2} />
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <input type="number" min={1} placeholder="Price" value={prodForm.price} onChange={(e) => setProdForm({ ...prodForm, price: Number(e.target.value) })} className="w-28 h-10 px-3 rounded-lg border bg-white text-xs tabular-nums" />
              <input type="number" min={0} placeholder="Stock" value={prodForm.stock} onChange={(e) => setProdForm({ ...prodForm, stock: Number(e.target.value) })} className="w-24 h-10 px-3 rounded-lg border bg-white text-xs tabular-nums" />
              <label className="text-xs flex items-center gap-1"><input type="checkbox" checked={prodForm.featured} onChange={(e) => setProdForm({ ...prodForm, featured: e.target.checked })} /> Featured</label>
              <label className="text-xs flex items-center gap-1"><input type="checkbox" checked={prodForm.certified} onChange={(e) => setProdForm({ ...prodForm, certified: e.target.checked })} /> Certified</label>
              <label className="px-3 h-10 rounded-lg border bg-[#FFF8EC] text-xs font-medium inline-flex items-center gap-1 cursor-pointer">
                <Upload className="w-3.5 h-3.5" /> Photo
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      const url = await uploadImageFile(f);
                      setProdForm({ ...prodForm, imageUrl: url });
                      notify('Product photo uploaded');
                    }
                  }}
                />
              </label>
              <button type="submit" className="px-5 h-10 rounded-lg bg-[#1B1B3A] text-white text-xs font-semibold cursor-pointer">
                {prodForm.id ? 'Update' : 'Add Product'}
              </button>
            </div>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {products.map((p) => (
              <div key={p.id} className="rounded-2xl frosted-card p-3 flex gap-3 items-center">
                <img src={p.imageUrl} alt="" className="w-16 h-16 rounded-xl object-cover shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold text-[#1B1B3A] truncate">{p.nameEn}</div>
                  <div className="text-xs text-[#6F6F8C] tabular-nums">{p.category} · {formatInr(p.price)} · Stock {p.stock}</div>
                </div>
                <div className="flex flex-col gap-1 shrink-0">
                  <button type="button" onClick={() => setProdForm({ id: p.id, category: p.category, nameEn: p.nameEn, nameHi: p.nameHi, descriptionEn: p.descriptionEn, descriptionHi: p.descriptionHi, price: p.price, stock: p.stock, featured: p.featured, certified: p.certified, active: p.active, imageUrl: p.imageUrl })} className="text-xs text-[#00838F] font-semibold cursor-pointer">Edit</button>
                  <button type="button" onClick={async () => { await apiFetch(`/api/admin/products/${p.id}`, { method: 'DELETE' }); loadTab('products'); refreshBootstrap(); }} className="text-xs text-red-700 cursor-pointer">Delete</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. YAGYA SERVICES */}
      {tab === 'yagyas' && (
        <div className="space-y-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (yagForm.id) {
                await apiFetch(`/api/admin/yagyas/${yagForm.id}`, { method: 'PUT', body: JSON.stringify(yagForm) });
                notify('Yagya updated');
              } else {
                await apiFetch('/api/admin/yagyas', { method: 'POST', body: JSON.stringify(yagForm) });
                notify('Yagya added');
              }
              setYagForm({ id: '', groupName: 'Graha Shanti', nameEn: '', nameHi: '', descriptionEn: '', descriptionHi: '', price: 5100, durationEn: '2 Hours', durationHi: '2 घंटे', imageUrl: '/defaults/havan-kund.svg', featured: false, active: true });
              loadTab('yagyas');
              refreshBootstrap();
            }}
            className="rounded-2xl frosted-card p-5 space-y-3"
          >
            <h2 className="font-display text-2xl font-bold text-[#1B1B3A]">{yagForm.id ? 'Edit Yagya' : 'Add Yagya Service'}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <select value={yagForm.groupName} onChange={(e) => setYagForm({ ...yagForm, groupName: e.target.value })} className="h-10 px-3 rounded-lg border bg-white text-xs">
                {['Graha Shanti', 'Dosh Nivaran', 'Devi & Devta Anushthan', 'Samskar & Vastu', 'Business Pujas'].map((g) => <option key={g}>{g}</option>)}
              </select>
              <input required placeholder="Name (EN)" value={yagForm.nameEn} onChange={(e) => setYagForm({ ...yagForm, nameEn: e.target.value })} className="h-10 px-3 rounded-lg border bg-white text-xs" />
              <input placeholder="Name (HI)" value={yagForm.nameHi} onChange={(e) => setYagForm({ ...yagForm, nameHi: e.target.value })} className="h-10 px-3 rounded-lg border bg-white text-xs" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <textarea required placeholder="Description (EN)" value={yagForm.descriptionEn} onChange={(e) => setYagForm({ ...yagForm, descriptionEn: e.target.value })} className="p-2.5 rounded-lg border bg-white text-xs" rows={2} />
              <textarea placeholder="Description (HI)" value={yagForm.descriptionHi} onChange={(e) => setYagForm({ ...yagForm, descriptionHi: e.target.value })} className="p-2.5 rounded-lg border bg-white text-xs" rows={2} />
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <input type="number" min={1} placeholder="Price" value={yagForm.price} onChange={(e) => setYagForm({ ...yagForm, price: Number(e.target.value) })} className="w-28 h-10 px-3 rounded-lg border bg-white text-xs tabular-nums" />
              <label className="text-xs flex items-center gap-1"><input type="checkbox" checked={yagForm.featured} onChange={(e) => setYagForm({ ...yagForm, featured: e.target.checked })} /> Featured</label>
              <label className="px-3 h-10 rounded-lg border bg-[#FFF8EC] text-xs font-medium inline-flex items-center gap-1 cursor-pointer">
                <Upload className="w-3.5 h-3.5" /> Photo
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      const url = await uploadImageFile(f);
                      setYagForm({ ...yagForm, imageUrl: url });
                    }
                  }}
                />
              </label>
              <button type="submit" className="px-5 h-10 rounded-lg bg-[#1B1B3A] text-white text-xs font-semibold cursor-pointer">
                {yagForm.id ? 'Update' : 'Add Yagya'}
              </button>
            </div>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {yagyas.map((y) => (
              <div key={y.id} className="rounded-2xl frosted-card p-3 flex gap-3 items-center">
                <img src={y.imageUrl} alt="" className="w-16 h-16 rounded-xl object-cover shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold text-[#1B1B3A] truncate">{y.nameEn}</div>
                  <div className="text-xs text-[#6F6F8C] tabular-nums">{y.groupName} · {formatInr(y.price)}</div>
                </div>
                <div className="flex flex-col gap-1 shrink-0">
                  <button type="button" onClick={() => setYagForm({ id: y.id, groupName: y.groupName, nameEn: y.nameEn, nameHi: y.nameHi, descriptionEn: y.descriptionEn, descriptionHi: y.descriptionHi, price: y.price, durationEn: y.durationEn, durationHi: y.durationHi, imageUrl: y.imageUrl, featured: y.featured, active: y.active })} className="text-xs text-[#00838F] font-semibold cursor-pointer">Edit</button>
                  <button type="button" onClick={async () => { await apiFetch(`/api/admin/yagyas/${y.id}`, { method: 'DELETE' }); loadTab('yagyas'); refreshBootstrap(); }} className="text-xs text-red-700 cursor-pointer">Delete</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. LEADS & BOOKINGS */}
      {tab === 'leads' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              <select value={leadStatus} onChange={(e) => setLeadStatus(e.target.value)} className="h-10 px-3 rounded-xl border bg-white text-xs">
                {['all', 'new', 'contacted', 'confirmed', 'completed', 'cancelled'].map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              <input value={leadSearch} onChange={(e) => setLeadSearch(e.target.value)} placeholder="Search name, phone, ref..." className="h-10 px-3 rounded-xl border bg-white text-xs" />
            </div>
            <a href="/api/admin/leads/export" className="px-4 h-10 rounded-xl bg-[#1B1B3A] text-white text-xs font-semibold inline-flex items-center gap-1.5">
              <Download className="w-3.5 h-3.5" /> {t('exportCsv')}
            </a>
          </div>

          {leads.length === 0 ? (
            <div className="rounded-2xl frosted-card p-10 text-center text-sm text-[#6F6F8C]">No leads found.</div>
          ) : (
            <div className="space-y-3">
              {leads.map((l) => (
                <div key={l.id} className="rounded-2xl frosted-card p-4 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-mono-num text-xs font-bold text-[#00838F] mr-2">{l.reference}</span>
                      <strong className="text-[#1B1B3A]">{l.name}</strong> · <span className="tabular-nums text-sm">{l.phone}</span> · <span className="text-xs text-[#6F6F8C]">{l.type}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        value={l.status}
                        onChange={async (e) => {
                          await apiFetch(`/api/admin/leads/${l.id}`, { method: 'PATCH', body: JSON.stringify({ status: e.target.value }) });
                          notify('Status updated');
                          loadTab('leads');
                        }}
                        className="h-8 px-2 rounded-lg border bg-white text-xs"
                      >
                        {['new', 'contacted', 'confirmed', 'completed', 'cancelled'].map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                      <a
                        href={buildWhatsappUrl(l.phone, `Namaste ${l.name}, regarding your Naman Vedic Astro request ${l.reference}.`)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-8 h-8 rounded-lg bg-[#E8F8F5] text-[#00695C] flex items-center justify-center"
                      >
                        <MessageCircle className="w-4 h-4" />
                      </a>
                      <button
                        type="button"
                        onClick={async () => {
                          await apiFetch(`/api/admin/leads/${l.id}`, { method: 'DELETE' });
                          loadTab('leads');
                        }}
                        className="w-8 h-8 rounded-lg text-red-700 hover:bg-red-50 flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <div className="text-xs text-[#4A4A6A] break-words">{JSON.stringify(l.details)}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 6. SETTINGS */}
      {tab === 'settings' && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            await apiFetch('/api/admin/settings', { method: 'PUT', body: JSON.stringify({ settings }) });
            notify('Settings saved');
            refreshBootstrap();
          }}
          className="rounded-2xl frosted-card p-6 space-y-4 max-w-3xl"
        >
          {[
            ['siteName', 'Site Name'],
            ['astrologerName', 'Astrologer Name'],
            ['phone', 'Phone Number'],
            ['whatsapp', 'WhatsApp Number (with country code)'],
            ['address', 'Address (EN)'],
            ['addressHi', 'Address (HI)'],
            ['seoTitle', 'SEO Title'],
            ['seoDescription', 'SEO Description'],
          ].map(([key, label]) => (
            <div key={key}>
              <label className="block text-xs font-medium text-[#4A4A6A] mb-1">{label}</label>
              <input value={settings[key] || ''} onChange={(e) => setSettings({ ...settings, [key]: e.target.value })} className="w-full h-10 px-3 rounded-xl border bg-white text-sm" />
            </div>
          ))}
          {[
            ['bioEn', 'Bio (EN)'],
            ['bioHi', 'Bio (HI)'],
            ['footerTextEn', 'Footer Disclaimer (EN)'],
            ['footerTextHi', 'Footer Disclaimer (HI)'],
          ].map(([key, label]) => (
            <div key={key}>
              <label className="block text-xs font-medium text-[#4A4A6A] mb-1">{label}</label>
              <textarea rows={3} value={settings[key] || ''} onChange={(e) => setSettings({ ...settings, [key]: e.target.value })} className="w-full p-3 rounded-xl border bg-white text-sm" />
            </div>
          ))}
          <button type="submit" className="px-6 h-11 rounded-xl bg-gradient-to-r from-[#FF9800] to-[#FFB300] text-[#1B1B3A] font-semibold text-sm cursor-pointer">
            {t('save')}
          </button>
        </form>
      )}

      {/* 7. CONTENT (FAQs & Testimonials) */}
      {tab === 'content' && (
        <div className="space-y-8">
          <div className="rounded-2xl frosted-card p-5 space-y-4">
            <h2 className="font-display text-2xl font-bold text-[#1B1B3A]">FAQs</h2>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await apiFetch('/api/admin/faqs', { method: 'POST', body: JSON.stringify(faqForm) });
                setFaqForm({ questionEn: '', questionHi: '', answerEn: '', answerHi: '' });
                notify('FAQ added');
                loadTab('content');
                refreshBootstrap();
              }}
              className="grid grid-cols-1 sm:grid-cols-2 gap-3"
            >
              <input required placeholder="Question (EN)" value={faqForm.questionEn} onChange={(e) => setFaqForm({ ...faqForm, questionEn: e.target.value })} className="h-10 px-3 rounded-lg border bg-white text-xs" />
              <input placeholder="Question (HI)" value={faqForm.questionHi} onChange={(e) => setFaqForm({ ...faqForm, questionHi: e.target.value })} className="h-10 px-3 rounded-lg border bg-white text-xs" />
              <input required placeholder="Answer (EN)" value={faqForm.answerEn} onChange={(e) => setFaqForm({ ...faqForm, answerEn: e.target.value })} className="h-10 px-3 rounded-lg border bg-white text-xs" />
              <input placeholder="Answer (HI)" value={faqForm.answerHi} onChange={(e) => setFaqForm({ ...faqForm, answerHi: e.target.value })} className="h-10 px-3 rounded-lg border bg-white text-xs" />
              <button type="submit" className="h-10 px-5 rounded-lg bg-[#1B1B3A] text-white text-xs font-semibold sm:col-span-2 w-fit cursor-pointer">Add FAQ</button>
            </form>
            <div className="divide-y">
              {faqs.map((f) => (
                <div key={f.id} className="py-2.5 flex justify-between gap-2 text-sm">
                  <span>{f.questionEn}</span>
                  <button type="button" onClick={async () => { await apiFetch(`/api/admin/faqs/${f.id}`, { method: 'DELETE' }); loadTab('content'); refreshBootstrap(); }} className="text-red-700 text-xs cursor-pointer">Delete</button>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl frosted-card p-5 space-y-4">
            <h2 className="font-display text-2xl font-bold text-[#1B1B3A]">Testimonials</h2>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await apiFetch('/api/admin/testimonials', { method: 'POST', body: JSON.stringify(testForm) });
                setTestForm({ name: '', city: '', quoteEn: '', quoteHi: '', photoUrl: '' });
                notify('Testimonial added');
                loadTab('content');
                refreshBootstrap();
              }}
              className="grid grid-cols-1 sm:grid-cols-2 gap-3"
            >
              <input required placeholder="Name" value={testForm.name} onChange={(e) => setTestForm({ ...testForm, name: e.target.value })} className="h-10 px-3 rounded-lg border bg-white text-xs" />
              <input placeholder="City" value={testForm.city} onChange={(e) => setTestForm({ ...testForm, city: e.target.value })} className="h-10 px-3 rounded-lg border bg-white text-xs" />
              <input required placeholder="Quote (EN)" value={testForm.quoteEn} onChange={(e) => setTestForm({ ...testForm, quoteEn: e.target.value })} className="h-10 px-3 rounded-lg border bg-white text-xs" />
              <input placeholder="Quote (HI)" value={testForm.quoteHi} onChange={(e) => setTestForm({ ...testForm, quoteHi: e.target.value })} className="h-10 px-3 rounded-lg border bg-white text-xs" />
              <button type="submit" className="h-10 px-5 rounded-lg bg-[#1B1B3A] text-white text-xs font-semibold sm:col-span-2 w-fit cursor-pointer">Add Testimonial</button>
            </form>
            <div className="divide-y">
              {testimonials.map((item) => (
                <div key={item.id} className="py-2.5 flex justify-between gap-2 text-sm">
                  <span><strong>{item.name}</strong> ({item.city}) — {item.quoteEn}</span>
                  <button type="button" onClick={async () => { await apiFetch(`/api/admin/testimonials/${item.id}`, { method: 'DELETE' }); loadTab('content'); refreshBootstrap(); }} className="text-red-700 text-xs cursor-pointer">Delete</button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

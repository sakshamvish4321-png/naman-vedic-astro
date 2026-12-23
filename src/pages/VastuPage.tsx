import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AiStatusLabel, PageBanner } from '../components/Layout';
import { VastuCompass } from '../components/Charts';
import { apiFetch, formatInr } from '../lib/api';

const DIRS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'] as const;

interface VastuRes {
  vastu: {
    propertyType: string;
    score: number;
    rating: string;
    doshas: Array<{ room: string; dir: string; issue: string; remedy: string }>;
    zoneStatus: Record<string, 'good' | 'neutral' | 'attention'>;
  };
  linkedProducts: Array<{ id: string; slug: string; nameEn: string; nameHi: string; price: number; imageUrl: string }>;
  aiExplanation: string | null;
  aiAnswered: boolean;
}

export const VastuPage: React.FC = () => {
  const { lang, t, loc } = useApp();
  const [propertyType, setPropertyType] = useState<'home' | 'flat' | 'office' | 'shop'>('home');
  const [entrance, setEntrance] = useState('E');
  const [rooms, setRooms] = useState<Record<string, string>>({
    kitchen: 'SE',
    masterBedroom: 'SW',
    poojaRoom: 'NE',
    livingRoom: 'N',
    toilet: 'NW',
  });
  const [floorPreview, setFloorPreview] = useState('');
  const [loading, setLoading] = useState(false);
  const [res, setRes] = useState<VastuRes | null>(null);
  const [leadName, setLeadName] = useState('');
  const [leadPhone, setLeadPhone] = useState('');
  const [leadRef, setLeadRef] = useState('');

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await apiFetch<VastuRes>('/api/vastu', {
        method: 'POST',
        body: JSON.stringify({ propertyType, entrance, rooms, lang }),
      });
      setRes(data);
    } finally {
      setLoading(false);
    }
  };

  const handleLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!leadName.trim() || !leadPhone.trim()) return;
    const out = await apiFetch<{ reference: string }>('/api/leads', {
      method: 'POST',
      body: JSON.stringify({
        type: 'vastu',
        name: leadName.trim(),
        phone: leadPhone.trim(),
        details: { propertyType, entrance, rooms, score: res?.vastu.score },
      }),
    });
    setLeadRef(out.reference);
  };

  return (
    <div>
      <PageBanner imageKey="banner_vastu" fallbackImg="/defaults/vastu.svg" title={t('vastuTitle')} subtitle={t('vastuSubtitle')} />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        <form onSubmit={handleAnalyze} className="rounded-3xl frosted-card p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#4A4A6A] mb-1">Property Type</label>
              <select value={propertyType} onChange={(e) => setPropertyType(e.target.value as 'home' | 'flat' | 'office' | 'shop')} className="w-full h-11 px-3 rounded-xl border border-[rgba(255,179,0,0.4)] bg-white text-sm capitalize">
                <option value="home">Home</option>
                <option value="flat">Flat / Apartment</option>
                <option value="office">Office</option>
                <option value="shop">Shop</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A4A6A] mb-1">Main Entrance</label>
              <select value={entrance} onChange={(e) => setEntrance(e.target.value)} className="w-full h-11 px-3 rounded-xl border border-[rgba(255,179,0,0.4)] bg-white text-sm">
                {DIRS.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A4A6A] mb-1">Floor Plan Photo (Optional)</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) setFloorPreview(URL.createObjectURL(file));
                }}
                className="w-full text-xs pt-2"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {[
              ['kitchen', 'Kitchen'],
              ['masterBedroom', 'Master Bedroom'],
              ['poojaRoom', 'Pooja Room'],
              ['livingRoom', 'Living Room'],
              ['toilet', 'Toilet'],
            ].map(([key, label]) => (
              <div key={key}>
                <label className="block text-xs font-medium text-[#4A4A6A] mb-1">{label}</label>
                <select value={rooms[key]} onChange={(e) => setRooms({ ...rooms, [key]: e.target.value })} className="w-full h-10 px-2.5 rounded-xl border border-[rgba(255,179,0,0.4)] bg-white text-sm">
                  {DIRS.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
            ))}
          </div>

          <button type="submit" disabled={loading} className="px-8 h-11 rounded-xl bg-gradient-to-r from-[#FF9800] to-[#FFB300] text-[#1B1B3A] font-semibold text-sm cursor-pointer">
            {loading ? t('loading') : t('calculate')}
          </button>
        </form>

        {res && (
          <div className="space-y-6 animate-slide-up">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
              <div className="md:col-span-5 rounded-3xl frosted-card p-6 text-center space-y-3">
                <VastuCompass zoneStatus={res.vastu.zoneStatus} />
                <div className="text-4xl font-bold text-[#1B1B3A] tabular-nums">{res.vastu.score} <span className="text-lg font-medium text-[#6F6F8C]">/ 100</span></div>
                <div className="text-sm font-semibold text-[#00838F]">{res.vastu.rating}</div>
                {floorPreview && <img src={floorPreview} alt="Floor Plan Preview" className="w-full max-h-40 object-contain rounded-xl border mt-2" />}
              </div>

              <div className="md:col-span-7 space-y-4">
                <div className="rounded-3xl frosted-card p-6 space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-2xl font-bold text-[#1B1B3A]">Non-Structural Remedies</h2>
                    <AiStatusLabel aiAnswered={res.aiAnswered} />
                  </div>
                  {res.aiExplanation && <p className="text-sm text-[#4A4A6A] leading-relaxed">{res.aiExplanation}</p>}
                  {res.vastu.doshas.length === 0 ? (
                    <p className="text-sm text-[#00695C]">Your selected layout reflects balanced directional harmony across primary zones.</p>
                  ) : (
                    <div className="space-y-3">
                      {res.vastu.doshas.map((d, i) => (
                        <div key={i} className="rounded-xl bg-[#FFF8EC] border border-[rgba(255,179,0,0.3)] p-4 text-sm">
                          <div className="font-semibold text-[#1B1B3A]">{d.room} ({d.dir})</div>
                          <p className="text-xs text-[#6F6F8C] mt-0.5">{d.issue}</p>
                          <p className="text-xs text-[#00695C] mt-1 font-medium">{d.remedy}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {res.linkedProducts.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {res.linkedProducts.map((p) => (
                      <Link key={p.id} to={`/shop/${p.slug}`} className="rounded-2xl frosted-card p-3 flex items-center gap-3 hover:bg-white">
                        <img src={p.imageUrl} alt="" className="w-12 h-12 rounded-lg object-cover shrink-0" />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-[#1B1B3A] truncate">{loc(p.nameEn, p.nameHi)}</div>
                          <div className="text-xs text-[#E67E00] font-bold tabular-nums">{formatInr(p.price)}</div>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}

                <div className="rounded-3xl frosted-card p-6">
                  <h3 className="font-display text-xl font-bold text-[#1B1B3A] mb-3">Book Personal Vastu Consultation</h3>
                  {leadRef ? (
                    <div className="flex items-center gap-2 text-sm text-[#00695C] font-semibold">
                      <CheckCircle2 className="w-5 h-5" />
                      {t('successLead')} {leadRef}
                    </div>
                  ) : (
                    <form onSubmit={handleLead} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input required placeholder={t('labelName')} value={leadName} onChange={(e) => setLeadName(e.target.value)} className="h-10 px-3 rounded-xl border border-[rgba(255,179,0,0.4)] bg-white text-sm" />
                      <input required placeholder={t('labelPhone')} value={leadPhone} onChange={(e) => setLeadPhone(e.target.value)} className="h-10 px-3 rounded-xl border border-[rgba(255,179,0,0.4)] bg-white text-sm" />
                      <button type="submit" className="h-10 rounded-xl bg-[#1B1B3A] text-white text-xs font-semibold cursor-pointer">{t('bookNow')}</button>
                    </form>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

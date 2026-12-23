import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Printer } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AiStatusLabel, PageBanner } from '../components/Layout';
import { CityPicker } from '../components/CityPicker';
import { NorthIndianChart } from '../components/Charts';
import { apiFetch, formatInr } from '../lib/api';

interface BrihatRes {
  kundali: {
    ayanamsa: number;
    lagna: { rashi: string; rashiHi: string; rashiIndex: number; degreeInRashi: number; nakshatra: string };
    planets: Array<{ name: string; nameHi: string; rashi: string; rashiHi: string; rashiIndex: number; degreeInRashi: number; nakshatra: string; house: number; dignity: string; retrograde: boolean }>;
    yogas: Array<{ name: string; nameHi: string; description: string }>;
    currentMahadasha: string;
    currentAntardasha: string;
  };
  remedies: {
    recommendations: Array<{ role: string; planet: string; stone: string; rudraksha: string; metal: string; finger: string; day: string; mantra: string }>;
  };
  matchedProducts: Array<{ id: string; slug: string; nameEn: string; nameHi: string; price: number; imageUrl: string }>;
  houseGuidance: Array<{ house: number; theme: string; planets: string[] }>;
  aiNarrative: string | null;
  aiAnswered: boolean;
}

export const BrihatKundaliPage: React.FC = () => {
  const { lang, t, loc, settings } = useApp();
  const [name, setName] = useState('');
  const [date, setDate] = useState('1995-05-15');
  const [time, setTime] = useState('10:30');
  const [city, setCity] = useState({ name: 'New Delhi', lat: 28.6139, lon: 77.209, tz: 330 });
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<BrihatRes | null>(null);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await apiFetch<BrihatRes>('/api/brihat', {
        method: 'POST',
        body: JSON.stringify({ name, date, time, lat: city.lat, lon: city.lon, timezoneOffsetMinutes: city.tz, city: city.name, lang }),
      });
      setData(res);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <PageBanner imageKey="banner_kundali" fallbackImg="/defaults/zodiac-wheel.svg" title={t('brihatTitle')} subtitle={t('brihatSubtitle')} />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <form onSubmit={handleGenerate} className="rounded-3xl frosted-card p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end no-print">
          <input placeholder={t('labelName')} value={name} onChange={(e) => setName(e.target.value)} className="h-11 px-3 rounded-xl border border-[rgba(255,179,0,0.4)] bg-white text-sm" />
          <input required type="date" value={date} onChange={(e) => setDate(e.target.value)} className="h-11 px-3 rounded-xl border border-[rgba(255,179,0,0.4)] bg-white text-sm tabular-nums" />
          <input required type="time" value={time} onChange={(e) => setTime(e.target.value)} className="h-11 px-3 rounded-xl border border-[rgba(255,179,0,0.4)] bg-white text-sm tabular-nums" />
          <CityPicker value={city.name} onSelect={(c) => setCity({ name: c.name, lat: c.lat, lon: c.lon, tz: c.tzOffsetMinutes })} />
          <button type="submit" disabled={loading} className="h-11 rounded-xl bg-gradient-to-r from-[#FF9800] to-[#FFB300] text-[#1B1B3A] font-semibold text-sm cursor-pointer">
            {loading ? t('loading') : t('calculate')}
          </button>
        </form>

        {data && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 no-print">
              <AiStatusLabel aiAnswered={data.aiAnswered} />
              <button
                type="button"
                onClick={() => window.print()}
                className="px-5 py-2.5 rounded-xl bg-[#1B1B3A] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
              >
                <Printer className="w-4 h-4 text-[#FFB300]" />
                {t('downloadPdf')}
              </button>
            </div>

            {/* Print-optimized white report header */}
            <div className="rounded-3xl bg-white border border-[#FFB300]/50 p-6 sm:p-8 space-y-6 shadow-sm">
              <div className="border-b border-[#FFB300]/40 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-3xl font-bold text-[#1B1B3A]">{t('brihatTitle')}</h2>
                  <p className="text-sm text-[#4A4A6A]">{name || 'Native'} · {date} · {time} · {city.name}</p>
                </div>
                <div className="text-xs text-right text-[#6F6F8C]">
                  <div className="font-semibold text-[#1B1B3A]">{settings.astrologerName || 'Swami Naman Maharaj Ji Jyotish'}</div>
                  <div>Lahiri Ayanamsa: {data.kundali.ayanamsa}°</div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                <NorthIndianChart lagnaRashiIndex={data.kundali.lagna.rashiIndex} planets={data.kundali.planets} />
                <div className="space-y-3 text-sm">
                  <div className="p-4 rounded-xl bg-[#FFF8EC]">
                    <strong>Lagna:</strong> {loc(data.kundali.lagna.rashi, data.kundali.lagna.rashiHi)} ({data.kundali.lagna.degreeInRashi}°) · {data.kundali.lagna.nakshatra}
                  </div>
                  <div className="p-4 rounded-xl bg-[#FFF8EC]">
                    <strong>Active Dasha:</strong> {data.kundali.currentMahadasha} Mahadasha / {data.kundali.currentAntardasha} Antardasha
                  </div>
                  <p className="text-sm text-[#4A4A6A] leading-relaxed">
                    {data.aiNarrative || 'This report highlights classical house placements, key yogas, and traditional spiritual practices for awareness and steady self-effort.'}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="font-display text-2xl font-bold text-[#1B1B3A] mb-3">Classical Yogas</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {data.kundali.yogas.map((y) => (
                    <div key={y.name} className="rounded-xl border border-[rgba(255,179,0,0.35)] p-4">
                      <div className="font-semibold text-[#1B1B3A]">{loc(y.name, y.nameHi)}</div>
                      <p className="text-xs text-[#4A4A6A] mt-1">{y.description}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="font-display text-2xl font-bold text-[#1B1B3A] mb-3">12 House-by-House Themes</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                  {data.houseGuidance.map((h) => (
                    <div key={h.house} className="p-3 rounded-xl bg-[#FFFDF8] border border-[rgba(27,27,58,0.08)] flex justify-between gap-2">
                      <div><strong>House {h.house}:</strong> {h.theme}</div>
                      <span className="text-[#C77800] font-semibold shrink-0">{h.planets.join(', ') || '—'}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="font-display text-2xl font-bold text-[#1B1B3A] mb-3">Remedies & Mantras</h3>
                <div className="space-y-3">
                  {data.remedies.recommendations.map((r) => (
                    <div key={r.planet} className="p-4 rounded-xl bg-[#FFF8EC] border border-[rgba(255,179,0,0.3)] text-sm">
                      <div className="font-bold text-[#1B1B3A]">{r.role}: {r.planet} — {r.stone} · {r.rudraksha} Rudraksha</div>
                      <div className="text-xs text-[#4A4A6A] mt-1">Metal: {r.metal} · Finger: {r.finger} · Day: {r.day}</div>
                      <div className="text-xs text-[#00695C] font-medium mt-1">Mantra: {r.mantra}</div>
                    </div>
                  ))}
                </div>
              </div>

              {data.matchedProducts.length > 0 && (
                <div className="no-print">
                  <h3 className="font-display text-2xl font-bold text-[#1B1B3A] mb-3">Related Certified Remedies</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {data.matchedProducts.map((p) => (
                      <Link key={p.id} to={`/shop/${p.slug}`} className="rounded-xl border border-[rgba(255,179,0,0.4)] p-3 flex items-center gap-3 hover:bg-[#FFF8EC]">
                        <img src={p.imageUrl} alt="" className="w-12 h-12 rounded-lg object-cover shrink-0" />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-[#1B1B3A] truncate">{loc(p.nameEn, p.nameHi)}</div>
                          <div className="text-xs text-[#E67E00] font-bold tabular-nums">{formatInr(p.price)}</div>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              <p className="text-[11px] text-[#6F6F8C] pt-4 border-t border-[rgba(27,27,58,0.08)]">{t('disclaimerShort')}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

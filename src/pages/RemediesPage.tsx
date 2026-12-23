import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { AiStatusLabel, PageBanner } from '../components/Layout';
import { CityPicker } from '../components/CityPicker';
import { apiFetch, formatInr } from '../lib/api';

interface RemediesRes {
  recommendations: Array<{ role: string; planet: string; stone: string; stoneSlug: string; rudraksha: string; metal: string; finger: string; day: string; mantra: string }>;
  stonesToAvoid: Array<{ planet: string; stone: string }>;
  linkedProducts: Array<{ id: string; slug: string; nameEn: string; nameHi: string; price: number; imageUrl: string }>;
  linkedYagyas: Array<{ id: string; slug: string; nameEn: string; nameHi: string; price: number; imageUrl: string }>;
  aiExplanation: string | null;
  aiAnswered: boolean;
}

export const RemediesPage: React.FC = () => {
  const { lang, t, loc } = useApp();
  const [date, setDate] = useState('1995-05-15');
  const [time, setTime] = useState('10:30');
  const [city, setCity] = useState({ name: 'New Delhi', lat: 28.6139, lon: 77.209, tz: 330 });
  const [loading, setLoading] = useState(false);
  const [res, setRes] = useState<RemediesRes | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await apiFetch<RemediesRes>('/api/remedies', {
        method: 'POST',
        body: JSON.stringify({ date, time, lat: city.lat, lon: city.lon, timezoneOffsetMinutes: city.tz, city: city.name, lang }),
      });
      setRes(data);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <PageBanner imageKey="banner_remedies" fallbackImg="/defaults/rudraksha.svg" title={t('remediesTitle')} subtitle={t('remediesSubtitle')} />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        <form onSubmit={handleSubmit} className="rounded-3xl frosted-card p-6 grid grid-cols-1 sm:grid-cols-4 gap-4 items-end">
          <input required type="date" value={date} onChange={(e) => setDate(e.target.value)} className="h-11 px-3 rounded-xl border border-[rgba(255,179,0,0.4)] bg-white text-sm tabular-nums" />
          <input required type="time" value={time} onChange={(e) => setTime(e.target.value)} className="h-11 px-3 rounded-xl border border-[rgba(255,179,0,0.4)] bg-white text-sm tabular-nums" />
          <CityPicker value={city.name} onSelect={(c) => setCity({ name: c.name, lat: c.lat, lon: c.lon, tz: c.tzOffsetMinutes })} />
          <button type="submit" disabled={loading} className="h-11 rounded-xl bg-gradient-to-r from-[#FF9800] to-[#FFB300] text-[#1B1B3A] font-semibold text-sm cursor-pointer">
            {loading ? t('loading') : t('calculate')}
          </button>
        </form>

        {res && (
          <div className="space-y-6 animate-slide-up">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {res.recommendations.map((rec) => (
                <div key={rec.planet} className="rounded-2xl frosted-card p-5 space-y-2.5">
                  <div className="text-xs font-semibold text-[#C77800]">{rec.role}</div>
                  <h2 className="font-display text-2xl font-bold text-[#1B1B3A]">{rec.stone}</h2>
                  <div className="text-sm text-[#4A4A6A]"><strong>Rudraksha:</strong> {rec.rudraksha} Mukhi</div>
                  <div className="text-xs text-[#4A4A6A]">Metal: {rec.metal} · Finger: {rec.finger} · Day: {rec.day}</div>
                  <div className="text-xs text-[#00695C] font-medium pt-1">Mantra: {rec.mantra}</div>
                </div>
              ))}
            </div>

            {res.stonesToAvoid.length > 0 && (
              <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 text-sm text-amber-900">
                <strong>Consult before wearing:</strong>{' '}
                {res.stonesToAvoid.map((a) => `${a.stone} (${a.planet})`).join(', ')}
              </div>
            )}

            <div className="rounded-2xl frosted-card p-5 space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-xl font-bold text-[#1B1B3A]">Guidance Note</h3>
                <AiStatusLabel aiAnswered={res.aiAnswered} />
              </div>
              <p className="text-sm text-[#4A4A6A] leading-relaxed">
                {res.aiExplanation || 'Wear strong planetary gemstones such as Blue Sapphire (Neelam) only after direct horoscope confirmation from Swami Naman Maharaj Ji.'}
              </p>
            </div>

            {res.linkedProducts.length > 0 && (
              <div>
                <h3 className="font-display text-2xl font-bold text-[#1B1B3A] mb-4">Matching Certified Remedies</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {res.linkedProducts.map((p) => (
                    <Link key={p.id} to={`/shop/${p.slug}`} className="rounded-2xl frosted-card frosted-card-hover p-4 flex items-center gap-3">
                      <img src={p.imageUrl} alt="" className="w-16 h-16 rounded-xl object-cover shrink-0" />
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-[#1B1B3A] truncate">{loc(p.nameEn, p.nameHi)}</div>
                        <div className="text-sm font-bold text-[#E67E00] tabular-nums">{formatInr(p.price)}</div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {res.linkedYagyas.length > 0 && (
              <div>
                <h3 className="font-display text-2xl font-bold text-[#1B1B3A] mb-4">Recommended Yagya</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {res.linkedYagyas.map((y) => (
                    <Link key={y.id} to={`/yagya/${y.slug}`} className="rounded-2xl frosted-card frosted-card-hover p-4 flex items-center gap-3">
                      <img src={y.imageUrl} alt="" className="w-16 h-16 rounded-xl object-cover shrink-0" />
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-[#1B1B3A] truncate">{loc(y.nameEn, y.nameHi)}</div>
                        <div className="text-sm font-bold text-[#00838F] tabular-nums">{formatInr(y.price)}</div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

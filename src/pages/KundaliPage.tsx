import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { AiStatusLabel, PageBanner } from '../components/Layout';
import { CityPicker } from '../components/CityPicker';
import { NorthIndianChart, SouthIndianChart } from '../components/Charts';
import { apiFetch } from '../lib/api';

interface PlanetRow {
  name: string;
  nameHi: string;
  rashi: string;
  rashiHi: string;
  rashiIndex: number;
  degreeInRashi: number;
  nakshatra: string;
  nakshatraHi: string;
  pada: number;
  house: number;
  retrograde: boolean;
  dignity: string;
  combust: boolean;
}

interface KundaliRes {
  kundali: {
    ayanamsa: number;
    lagna: PlanetRow;
    planets: PlanetRow[];
    manglik: { isManglik: boolean; fromLagna: boolean; fromMoon: boolean; severity: string };
    currentMahadasha: string;
    currentAntardasha: string;
    dashas: Array<{ lord: string; lordHi: string; start: string; end: string; isCurrent: boolean }>;
  };
  aiSummary: string | null;
  aiAnswered: boolean;
}

export const KundaliPage: React.FC = () => {
  const { lang, t, loc } = useApp();
  const [name, setName] = useState('');
  const [date, setDate] = useState('1995-05-15');
  const [time, setTime] = useState('10:30');
  const [city, setCity] = useState({ name: 'New Delhi', lat: 28.6139, lon: 77.209, tz: 330 });
  const [chartStyle, setChartStyle] = useState<'north' | 'south'>('north');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<KundaliRes | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await apiFetch<KundaliRes>('/api/kundali', {
        method: 'POST',
        body: JSON.stringify({
          name,
          date,
          time,
          lat: city.lat,
          lon: city.lon,
          timezoneOffsetMinutes: city.tz,
          city: city.name,
          lang,
        }),
      });
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : t('errServer'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <PageBanner imageKey="banner_kundali" fallbackImg="/defaults/zodiac-wheel.svg" title={t('kundaliTitle')} subtitle={t('kundaliSubtitle')} />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        <form onSubmit={handleSubmit} className="rounded-3xl frosted-card p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
          <div>
            <label className="block text-xs font-medium text-[#4A4A6A] mb-1.5">{t('labelName')}</label>
            <input value={name} onChange={(e) => setName(e.target.value)} className="w-full h-11 px-3 rounded-xl border border-[rgba(255,179,0,0.4)] bg-white text-sm" />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#4A4A6A] mb-1.5">{t('labelDate')}</label>
            <input required type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full h-11 px-3 rounded-xl border border-[rgba(255,179,0,0.4)] bg-white text-sm tabular-nums" />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#4A4A6A] mb-1.5">{t('labelTime')}</label>
            <input required type="time" value={time} onChange={(e) => setTime(e.target.value)} className="w-full h-11 px-3 rounded-xl border border-[rgba(255,179,0,0.4)] bg-white text-sm tabular-nums" />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#4A4A6A] mb-1.5">{t('labelCity')}</label>
            <CityPicker value={city.name} onSelect={(c) => setCity({ name: c.name, lat: c.lat, lon: c.lon, tz: c.tzOffsetMinutes })} />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="h-11 rounded-xl bg-gradient-to-r from-[#FF9800] to-[#FFB300] text-[#1B1B3A] font-semibold text-sm cursor-pointer disabled:opacity-60"
          >
            {loading ? t('loading') : t('calculate')}
          </button>
        </form>
        {error && <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl p-3">{error}</p>}

        {result && (
          <div className="space-y-6 animate-slide-up">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-5 rounded-3xl frosted-card p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-2xl font-bold text-[#1B1B3A]">Lagna Chart</h2>
                  <div className="flex rounded-lg bg-[#FFF8EC] p-0.5 border border-[rgba(255,179,0,0.35)]">
                    <button type="button" onClick={() => setChartStyle('north')} className={`px-2.5 py-1 text-xs font-semibold rounded-md cursor-pointer ${chartStyle === 'north' ? 'bg-[#1B1B3A] text-white' : 'text-[#4A4A6A]'}`}>North</button>
                    <button type="button" onClick={() => setChartStyle('south')} className={`px-2.5 py-1 text-xs font-semibold rounded-md cursor-pointer ${chartStyle === 'south' ? 'bg-[#1B1B3A] text-white' : 'text-[#4A4A6A]'}`}>South</button>
                  </div>
                </div>
                {chartStyle === 'north' ? (
                  <NorthIndianChart lagnaRashiIndex={result.kundali.lagna.rashiIndex} planets={result.kundali.planets} />
                ) : (
                  <SouthIndianChart lagnaRashiIndex={result.kundali.lagna.rashiIndex} planets={result.kundali.planets} />
                )}
                <div className="text-xs text-[#4A4A6A] text-center tabular-nums">
                  Lagna: <strong>{loc(result.kundali.lagna.rashi, result.kundali.lagna.rashiHi)} {result.kundali.lagna.degreeInRashi}°</strong> · Lahiri Ayanamsa: {result.kundali.ayanamsa}°
                </div>
              </div>

              <div className="lg:col-span-7 rounded-3xl frosted-card p-6 space-y-4 overflow-x-auto">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-2xl font-bold text-[#1B1B3A]">Planetary Positions</h2>
                  <span className="text-xs font-medium text-[#4A4A6A]">
                    Manglik: <strong>{result.kundali.manglik.isManglik ? result.kundali.manglik.severity : 'No'}</strong>
                  </span>
                </div>
                <table className="w-full text-sm text-left">
                  <thead className="text-xs text-[#6F6F8C] border-b border-[rgba(255,179,0,0.35)]">
                    <tr>
                      <th className="py-2 pr-3">Planet</th>
                      <th className="py-2 pr-3">Rashi</th>
                      <th className="py-2 pr-3">Deg</th>
                      <th className="py-2 pr-3">Nakshatra</th>
                      <th className="py-2 pr-3">House</th>
                      <th className="py-2">State</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[rgba(27,27,58,0.06)] tabular-nums">
                    {result.kundali.planets.map((p) => (
                      <tr key={p.name}>
                        <td className="py-2.5 pr-3 font-semibold text-[#1B1B3A]">{loc(p.name, p.nameHi)}{p.retrograde && p.name !== 'Rahu' && p.name !== 'Ketu' ? ' (R)' : ''}</td>
                        <td className="py-2.5 pr-3">{loc(p.rashi, p.rashiHi)}</td>
                        <td className="py-2.5 pr-3">{p.degreeInRashi.toFixed(1)}°</td>
                        <td className="py-2.5 pr-3">{loc(p.nakshatra, p.nakshatraHi)}-{p.pada}</td>
                        <td className="py-2.5 pr-3">H{p.house}</td>
                        <td className="py-2.5 text-xs text-[#4A4A6A]">{p.combust ? 'Combust' : p.dignity}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Vimshottari Dasha */}
            <div className="rounded-3xl frosted-card p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-2xl font-bold text-[#1B1B3A]">Vimshottari Dasha Timeline</h2>
                <span className="text-xs font-semibold text-[#00838F]">
                  Active: {result.kundali.currentMahadasha} / {result.kundali.currentAntardasha}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                {result.kundali.dashas.map((d) => (
                  <div
                    key={`${d.lord}-${d.start}`}
                    className={`rounded-xl p-3.5 border ${d.isCurrent ? 'bg-[#1B1B3A] text-white border-[#FFB300]' : 'bg-[#FFF8EC] border-[rgba(255,179,0,0.3)] text-[#1B1B3A]'}`}
                  >
                    <div className="text-sm font-bold">{loc(d.lord, d.lordHi)}</div>
                    <div className={`text-[11px] tabular-nums mt-0.5 ${d.isCurrent ? 'text-[#FFD54F]' : 'text-[#6F6F8C]'}`}>
                      {d.start} → {d.end}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Summary */}
            <div className="rounded-3xl frosted-card p-6 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl font-bold text-[#1B1B3A]">Birth Chart Overview</h2>
                <AiStatusLabel aiAnswered={result.aiAnswered} />
              </div>
              <p className="text-sm text-[#4A4A6A] leading-relaxed whitespace-pre-wrap">
                {result.aiSummary ||
                  `Your Lagna is ${result.kundali.lagna.rashi} and current Mahadasha is ${result.kundali.currentMahadasha} (Antardasha: ${result.kundali.currentAntardasha}). Consult Swami Naman Maharaj Ji for a personal deep reading of career, relationships, and wellbeing.`}
              </p>
              <p className="text-xs text-[#6F6F8C]">{t('disclaimerShort')}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

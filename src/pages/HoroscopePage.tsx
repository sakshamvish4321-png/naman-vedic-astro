import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { AiStatusLabel, PageBanner } from '../components/Layout';
import { apiFetch } from '../lib/api';

const RASHIS = [
  ['mesh', 'Aries', 'मेष'],
  ['vrishabh', 'Taurus', 'वृषभ'],
  ['mithun', 'Gemini', 'मिथुन'],
  ['kark', 'Cancer', 'कर्क'],
  ['singh', 'Leo', 'सिंह'],
  ['kanya', 'Virgo', 'कन्या'],
  ['tula', 'Libra', 'तुला'],
  ['vrishchik', 'Scorpio', 'वृश्चिक'],
  ['dhanu', 'Sagittarius', 'धनु'],
  ['makar', 'Capricorn', 'मकर'],
  ['kumbh', 'Aquarius', 'कुंभ'],
  ['meen', 'Pisces', 'मीन'],
];

interface HoroscopeData {
  rashi: string;
  period: string;
  date: string;
  summary: string;
  career: string;
  relationships: string;
  wellbeing: string;
  luckyColor: string;
  luckyNumber: number;
  transits: { moonHouse: number; jupHouse: number; satHouse: number };
}

export const HoroscopePage: React.FC = () => {
  const { lang, t, loc } = useApp();
  const [selected, setSelected] = useState('mesh');
  const [period, setPeriod] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [horoscope, setHoroscope] = useState<HoroscopeData | null>(null);
  const [aiAnswered, setAiAnswered] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    apiFetch<{ horoscope: HoroscopeData; aiAnswered: boolean }>(
      `/api/horoscope?rashi=${selected}&period=${period}&lang=${lang}`
    )
      .then((res) => {
        setHoroscope(res.horoscope);
        setAiAnswered(res.aiAnswered);
      })
      .catch(() => setHoroscope(null))
      .finally(() => setLoading(false));
  }, [selected, period, lang]);

  return (
    <div>
      <PageBanner imageKey="banner_horoscope" fallbackImg="/defaults/navgraha.svg" title={t('horoscopeTitle')} subtitle={t('horoscopeSubtitle')} />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
          {RASHIS.map(([slug, en, hi]) => {
            const active = selected === slug;
            return (
              <button
                key={slug}
                type="button"
                onClick={() => setSelected(slug)}
                className={`rounded-2xl overflow-hidden border transition cursor-pointer ${
                  active ? 'border-[#FF9800] ring-2 ring-[#FF9800]/30 bg-white' : 'border-[rgba(255,179,0,0.3)] bg-white/80 hover:bg-white'
                }`}
              >
                <img src={`/defaults/rashi-${slug}.svg`} alt={en} className="w-full aspect-square object-cover" />
                <div className="py-1.5 text-center text-xs font-semibold text-[#1B1B3A]">{loc(en, hi)}</div>
              </button>
            );
          })}
        </div>

        <div className="rounded-3xl frosted-card p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 bg-[#FFF8EC] p-1 rounded-xl border border-[rgba(255,179,0,0.35)]">
              {(['daily', 'weekly', 'monthly'] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPeriod(p)}
                  className={`px-4 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                    period === p ? 'bg-[#1B1B3A] text-white' : 'text-[#4A4A6A]'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
            <AiStatusLabel aiAnswered={aiAnswered} />
          </div>

          {loading || !horoscope ? (
            <div className="h-36 rounded-2xl bg-[#FFF3D6]/60 animate-pulse" />
          ) : (
            <div className="space-y-5">
              <div>
                <h2 className="font-display text-3xl font-bold text-[#1B1B3A]">{horoscope.rashi}</h2>
                <div className="text-xs text-[#6F6F8C] mt-0.5 tabular-nums">
                  {horoscope.date} · Transit Houses — Moon: H{horoscope.transits.moonHouse} · Jupiter: H{horoscope.transits.jupHouse} · Saturn: H{horoscope.transits.satHouse}
                </div>
              </div>
              <p className="text-sm sm:text-base text-[#1B1B3A] leading-relaxed">{horoscope.summary}</p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="rounded-2xl bg-[#FFF8EC] p-4">
                  <div className="text-xs font-semibold text-[#C77800]">Career</div>
                  <p className="mt-1 text-sm text-[#4A4A6A]">{horoscope.career}</p>
                </div>
                <div className="rounded-2xl bg-[#FFF8EC] p-4">
                  <div className="text-xs font-semibold text-[#C77800]">Relationships</div>
                  <p className="mt-1 text-sm text-[#4A4A6A]">{horoscope.relationships}</p>
                </div>
                <div className="rounded-2xl bg-[#FFF8EC] p-4">
                  <div className="text-xs font-semibold text-[#C77800]">Wellbeing</div>
                  <p className="mt-1 text-sm text-[#4A4A6A]">{horoscope.wellbeing}</p>
                </div>
              </div>
              <div className="text-xs text-[#4A4A6A]">
                Lucky Color: <strong>{horoscope.luckyColor}</strong> · Lucky Number: <strong className="tabular-nums">{horoscope.luckyNumber}</strong>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

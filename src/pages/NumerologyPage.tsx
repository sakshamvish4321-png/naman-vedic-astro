import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { AiStatusLabel, PageBanner } from '../components/Layout';
import { apiFetch } from '../lib/api';

interface NumRes {
  numerology: {
    system: string;
    mulank: number;
    bhagyank: number;
    nameCompound: number;
    nameNumber: number;
    personalYear: number;
    mobileVibration: number | null;
    gridCounts: Record<number, number>;
    missing: number[];
    repeated: Array<{ num: number; count: number }>;
    traits: { planet: string; luckyColors: string[]; luckyDays: string[]; friendly: number[] };
    businessAnalysis: null | {
      businessName: string;
      compoundNumber: number;
      singleNumber: number;
      suitability: string;
      luckyNumbers: number[];
      luckyColors: string[];
      luckyDays: string[];
      suggestions: Array<{ spelling: string; compound: number; single: number }>;
    };
  };
  aiExplanation: string | null;
  aiAnswered: boolean;
}

const LO_SHU_LAYOUT = [4, 9, 2, 3, 5, 7, 8, 1, 6];

export const NumerologyPage: React.FC = () => {
  const { lang, t } = useApp();
  const [name, setName] = useState('');
  const [dob, setDob] = useState('1995-05-15');
  const [mobile, setMobile] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [system, setSystem] = useState<'chaldean' | 'pythagorean'>('chaldean');
  const [loading, setLoading] = useState(false);
  const [res, setRes] = useState<NumRes | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setLoading(true);
    try {
      const data = await apiFetch<NumRes>('/api/numerology', {
        method: 'POST',
        body: JSON.stringify({ name: name.trim(), dob, mobile, businessName, system, lang }),
      });
      setRes(data);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <PageBanner imageKey="banner_numerology" fallbackImg="/defaults/numerology.svg" title={t('numerologyTitle')} subtitle={t('numerologySubtitle')} />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        <form onSubmit={handleSubmit} className="rounded-3xl frosted-card p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <input required placeholder={`${t('labelName')} *`} value={name} onChange={(e) => setName(e.target.value)} className="h-11 px-3 rounded-xl border border-[rgba(255,179,0,0.4)] bg-white text-sm" />
            <input required type="date" value={dob} onChange={(e) => setDob(e.target.value)} className="h-11 px-3 rounded-xl border border-[rgba(255,179,0,0.4)] bg-white text-sm tabular-nums" />
            <input placeholder={t('labelMobileNum')} value={mobile} onChange={(e) => setMobile(e.target.value)} className="h-11 px-3 rounded-xl border border-[rgba(255,179,0,0.4)] bg-white text-sm tabular-nums" />
            <input placeholder={t('labelBusinessName')} value={businessName} onChange={(e) => setBusinessName(e.target.value)} className="h-11 px-3 rounded-xl border border-[rgba(255,179,0,0.4)] bg-white text-sm" />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1 bg-[#FFF8EC] p-1 rounded-xl border border-[rgba(255,179,0,0.35)]">
              <button type="button" onClick={() => setSystem('chaldean')} className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${system === 'chaldean' ? 'bg-[#1B1B3A] text-white' : 'text-[#4A4A6A]'}`}>Chaldean</button>
              <button type="button" onClick={() => setSystem('pythagorean')} className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${system === 'pythagorean' ? 'bg-[#1B1B3A] text-white' : 'text-[#4A4A6A]'}`}>Pythagorean</button>
            </div>
            <button type="submit" disabled={loading} className="px-8 h-11 rounded-xl bg-gradient-to-r from-[#FF9800] to-[#FFB300] text-[#1B1B3A] font-semibold text-sm cursor-pointer">
              {loading ? t('loading') : t('calculate')}
            </button>
          </div>
        </form>

        {res && (
          <div className="space-y-6 animate-slide-up">
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3.5">
              {[
                ['Mulank (Driver)', res.numerology.mulank],
                ['Bhagyank (Destiny)', res.numerology.bhagyank],
                ['Name Number', `${res.numerology.nameNumber} (${res.numerology.nameCompound})`],
                ['Personal Year', res.numerology.personalYear],
                ['Mobile Vibration', res.numerology.mobileVibration ?? '—'],
              ].map(([k, v]) => (
                <div key={String(k)} className="rounded-2xl frosted-card p-4 text-center">
                  <div className="text-xs text-[#6F6F8C]">{k}</div>
                  <div className="text-2xl font-bold text-[#1B1B3A] mt-1 tabular-nums">{v}</div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
              <div className="md:col-span-5 rounded-3xl frosted-card p-6">
                <h2 className="font-display text-2xl font-bold text-[#1B1B3A] mb-4 text-center">Lo Shu Grid</h2>
                <div className="grid grid-cols-3 gap-2 max-w-[260px] mx-auto">
                  {LO_SHU_LAYOUT.map((num) => {
                    const count = res.numerology.gridCounts[num] || 0;
                    return (
                      <div
                        key={num}
                        className={`aspect-square rounded-xl border flex items-center justify-center font-bold text-lg tabular-nums ${
                          count === 0 ? 'bg-white text-[#C0C0D0] border-dashed border-[#D0D0DE]' : count >= 2 ? 'bg-[#FFF3D6] text-[#1B1B3A] border-[#FF9800]' : 'bg-[#FFFDF8] text-[#1B1B3A] border-[rgba(255,179,0,0.4)]'
                        }`}
                      >
                        {count === 0 ? num : String(num).repeat(Math.min(count, 4))}
                      </div>
                    );
                  })}
                </div>
                <div className="mt-4 text-xs text-[#4A4A6A] space-y-1 text-center">
                  <div><strong>Missing:</strong> {res.numerology.missing.join(', ') || 'None'}</div>
                  <div><strong>Repeated:</strong> {res.numerology.repeated.map((r) => `${r.num} (${r.count}×)`).join(', ') || 'None'}</div>
                </div>
              </div>

              <div className="md:col-span-7 space-y-4">
                <div className="rounded-3xl frosted-card p-6 space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-2xl font-bold text-[#1B1B3A]">Numerology Insights</h2>
                    <AiStatusLabel aiAnswered={res.aiAnswered} />
                  </div>
                  <p className="text-sm text-[#4A4A6A] leading-relaxed">
                    {res.aiExplanation ||
                      `Ruling planet: ${res.numerology.traits.planet}. Lucky colors: ${res.numerology.traits.luckyColors.join(', ')}. Lucky days: ${res.numerology.traits.luckyDays.join(', ')}. Friendly numbers: ${res.numerology.traits.friendly.join(', ')}.`}
                  </p>
                </div>

                {res.numerology.businessAnalysis && (
                  <div className="rounded-3xl frosted-card p-6 space-y-3">
                    <h3 className="font-display text-2xl font-bold text-[#1B1B3A]">
                      Business Analysis: {res.numerology.businessAnalysis.businessName}
                    </h3>
                    <div className="text-sm text-[#4A4A6A] tabular-nums">
                      Compound: <strong>{res.numerology.businessAnalysis.compoundNumber}</strong> · Single: <strong>{res.numerology.businessAnalysis.singleNumber}</strong> · Compatibility: <strong>{res.numerology.businessAnalysis.suitability}</strong>
                    </div>
                    <div className="text-xs font-semibold text-[#C77800] pt-1">Alternative Spelling Suggestions</div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {res.numerology.businessAnalysis.suggestions.map((s) => (
                        <div key={s.spelling} className="rounded-xl bg-[#FFF8EC] border border-[rgba(255,179,0,0.3)] px-3.5 py-2.5 flex items-center justify-between text-sm">
                          <span className="font-semibold text-[#1B1B3A]">{s.spelling}</span>
                          <span className="text-xs text-[#6F6F8C] tabular-nums">{s.compound} → {s.single}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

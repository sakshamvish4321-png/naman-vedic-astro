import React, { useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AiStatusLabel, PageBanner } from '../components/Layout';
import { CityPicker } from '../components/CityPicker';
import { ScoreGauge } from '../components/Charts';
import { apiFetch } from '../lib/api';

interface MatchingResult {
  matching: {
    totalScore: number;
    maxScore: number;
    conclusion: string;
    kootas: Array<{ name: string; nameHi: string; boyValue: string; girlValue: string; score: number; max: number; note: string }>;
    warnings: { nadiDosha: boolean; bhakootDosha: boolean; manglikMismatch: boolean; bothManglik: boolean };
    boy: { manglik: { isManglik: boolean; severity: string } };
    girl: { manglik: { isManglik: boolean; severity: string } };
  };
  aiExplanation: string | null;
  aiAnswered: boolean;
}

export const MatchingPage: React.FC = () => {
  const { lang, t, loc } = useApp();
  const [boy, setBoy] = useState({ name: '', date: '1994-03-20', time: '09:15', city: 'New Delhi', lat: 28.6139, lon: 77.209, tz: 330 });
  const [girl, setGirl] = useState({ name: '', date: '1996-08-12', time: '14:40', city: 'Jaipur', lat: 26.9124, lon: 75.7873, tz: 330 });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<MatchingResult | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await apiFetch<MatchingResult>('/api/matching', {
        method: 'POST',
        body: JSON.stringify({
          boy: { name: boy.name, date: boy.date, time: boy.time, lat: boy.lat, lon: boy.lon, timezoneOffsetMinutes: boy.tz, city: boy.city },
          girl: { name: girl.name, date: girl.date, time: girl.time, lat: girl.lat, lon: girl.lon, timezoneOffsetMinutes: girl.tz, city: girl.city },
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
      <PageBanner imageKey="banner_matching" fallbackImg="/defaults/matching.svg" title={t('matchingTitle')} subtitle={t('matchingSubtitle')} />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[
            { label: t('labelBoyDetails'), state: boy, set: setBoy },
            { label: t('labelGirlDetails'), state: girl, set: setGirl },
          ].map(({ label, state, set }) => (
            <div key={label} className="rounded-3xl frosted-card p-6 space-y-4">
              <h2 className="font-display text-2xl font-bold text-[#1B1B3A]">{label}</h2>
              <input placeholder={t('labelName')} value={state.name} onChange={(e) => set({ ...state, name: e.target.value })} className="w-full h-11 px-3 rounded-xl border border-[rgba(255,179,0,0.4)] bg-white text-sm" />
              <div className="grid grid-cols-2 gap-3">
                <input required type="date" value={state.date} onChange={(e) => set({ ...state, date: e.target.value })} className="h-11 px-3 rounded-xl border border-[rgba(255,179,0,0.4)] bg-white text-sm tabular-nums" />
                <input required type="time" value={state.time} onChange={(e) => set({ ...state, time: e.target.value })} className="h-11 px-3 rounded-xl border border-[rgba(255,179,0,0.4)] bg-white text-sm tabular-nums" />
              </div>
              <CityPicker value={state.city} onSelect={(c) => set({ ...state, city: c.name, lat: c.lat, lon: c.lon, tz: c.tzOffsetMinutes })} />
            </div>
          ))}
          <div className="lg:col-span-2 flex justify-center">
            <button type="submit" disabled={loading} className="px-10 h-12 rounded-xl bg-gradient-to-r from-[#FF9800] to-[#FFB300] text-[#1B1B3A] font-semibold text-sm shadow-sm cursor-pointer">
              {loading ? t('loading') : t('calculate')}
            </button>
          </div>
        </form>
        {error && <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl p-3">{error}</p>}

        {result && (
          <div className="space-y-6 animate-slide-up">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
              <div className="md:col-span-4 rounded-3xl frosted-card p-6 text-center space-y-4">
                <ScoreGauge score={result.matching.totalScore} max={36} label={result.matching.conclusion} />
                <div className="text-xs text-[#4A4A6A] space-y-1">
                  <div>Groom Manglik: <strong>{result.matching.boy.manglik.isManglik ? result.matching.boy.manglik.severity : 'No'}</strong></div>
                  <div>Bride Manglik: <strong>{result.matching.girl.manglik.isManglik ? result.matching.girl.manglik.severity : 'No'}</strong></div>
                </div>
              </div>
              <div className="md:col-span-8 rounded-3xl frosted-card p-6 overflow-x-auto">
                <h3 className="font-display text-2xl font-bold text-[#1B1B3A] mb-3">Ashtakoota Breakdown</h3>
                <table className="w-full text-sm text-left">
                  <thead className="text-xs text-[#6F6F8C] border-b border-[rgba(255,179,0,0.35)]">
                    <tr>
                      <th className="py-2 pr-3">Koota</th>
                      <th className="py-2 pr-3">Groom</th>
                      <th className="py-2 pr-3">Bride</th>
                      <th className="py-2 text-right">Score</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[rgba(27,27,58,0.06)] tabular-nums">
                    {result.matching.kootas.map((k) => (
                      <tr key={k.name}>
                        <td className="py-2.5 pr-3 font-semibold text-[#1B1B3A]">{loc(k.name, k.nameHi)}</td>
                        <td className="py-2.5 pr-3 text-[#4A4A6A]">{k.boyValue}</td>
                        <td className="py-2.5 pr-3 text-[#4A4A6A]">{k.girlValue}</td>
                        <td className="py-2.5 text-right font-bold text-[#1B1B3A]">{k.score} / {k.max}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {(result.matching.warnings.nadiDosha || result.matching.warnings.bhakootDosha || result.matching.warnings.manglikMismatch) && (
              <div className="rounded-2xl bg-amber-50 border border-amber-300 p-4 flex items-start gap-3 text-sm text-amber-900">
                <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-amber-700" />
                <div className="space-y-1">
                  {result.matching.warnings.nadiDosha && <p><strong>Nadi Dosha noted:</strong> Consider a traditional review with Swami Naman Maharaj Ji to check cancellation exceptions.</p>}
                  {result.matching.warnings.bhakootDosha && <p><strong>Bhakoot Dosha noted:</strong> Planetary lord friendship may soften this; personal review is recommended.</p>}
                  {result.matching.warnings.manglikMismatch && <p><strong>Manglik mismatch:</strong> One chart shows Manglik placement while the other does not.</p>}
                </div>
              </div>
            )}

            <div className="rounded-3xl frosted-card p-6 space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-2xl font-bold text-[#1B1B3A]">Guidance Summary</h3>
                <AiStatusLabel aiAnswered={result.aiAnswered} />
              </div>
              <p className="text-sm text-[#4A4A6A] leading-relaxed">
                {result.aiExplanation ||
                  `Total Ashtakoota score is ${result.matching.totalScore} out of 36 (${result.matching.conclusion}). Scores 28+ are Excellent, 21–27 Good, 18–20 Average, below 18 Not recommended without deeper chart review.`}
              </p>
              <p className="text-xs text-[#6F6F8C]">{t('disclaimerShort')}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, CheckCircle2, MessageCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PageBanner } from '../components/Layout';
import { apiFetch, buildWhatsappUrl, formatInr } from '../lib/api';
import type { YagyaItem } from '../lib/types';

const GROUPS = ['All', 'Graha Shanti', 'Dosh Nivaran', 'Devi & Devta Anushthan', 'Samskar & Vastu', 'Business Pujas'];
const PROCESS_STEPS = [
  ['Sankalp', 'संकल्प'],
  ['Ganapati Pujan', 'गणपति पूजन'],
  ['Main Havan', 'मुख्य हवन'],
  ['Purnahuti', 'पूर्णाहुति'],
  ['Aarti', 'आरती'],
  ['Prasad', 'प्रसाद'],
];

export const YagyaPage: React.FC = () => {
  const { t, loc } = useApp();
  const [yagyas, setYagyas] = useState<YagyaItem[]>([]);
  const [group, setGroup] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const q = group !== 'All' ? `?group=${encodeURIComponent(group)}` : '';
    apiFetch<{ yagyas: YagyaItem[] }>(`/api/yagyas${q}`)
      .then((res) => setYagyas(res.yagyas || []))
      .catch(() => setYagyas([]))
      .finally(() => setLoading(false));
  }, [group]);

  return (
    <div>
      <PageBanner imageKey="banner_yagya" fallbackImg="/defaults/havan-kund.svg" title={t('yagyaTitle')} subtitle={t('yagyaSubtitle')} />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2 mb-6">
          {GROUPS.map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGroup(g)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                group === g ? 'bg-[#1B1B3A] text-white' : 'bg-white border border-[rgba(255,179,0,0.4)] text-[#4A4A6A] hover:bg-[#FFF8EC]'
              }`}
            >
              {g}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-72 rounded-2xl bg-[#FFF3D6]/70 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {yagyas.map((y) => (
              <Link key={y.id} to={`/yagya/${y.slug}`} className="rounded-2xl frosted-card frosted-card-hover overflow-hidden flex flex-col">
                <div className="aspect-[16/10] bg-[#FFF8EC] overflow-hidden">
                  <img src={y.imageUrl} alt={loc(y.nameEn, y.nameHi)} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <div className="text-xs text-[#6F6F8C]">{y.groupName} · {loc(y.durationEn, y.durationHi)}</div>
                  <h2 className="mt-1 font-display text-2xl font-bold text-[#1B1B3A]">{loc(y.nameEn, y.nameHi)}</h2>
                  <p className="mt-1.5 text-xs text-[#4A4A6A] line-clamp-2 flex-1">{loc(y.descriptionEn, y.descriptionHi)}</p>
                  <div className="mt-4 pt-3 border-t border-[rgba(27,27,58,0.06)] flex items-center justify-between">
                    <span className="text-base font-bold text-[#1B1B3A] tabular-nums">{formatInr(y.price)}</span>
                    <span className="text-xs font-semibold text-[#00838F]">{t('bookNow')} →</span>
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

interface MuhuratDay {
  date: string;
  vara: string;
  tithi: string;
  nakshatra: string;
  quality: 'good' | 'average' | 'avoid';
  abhijit: string;
}

export const YagyaDetailPage: React.FC = () => {
  const { slug } = useParams();
  const { t, loc, settings } = useApp();
  const [yagya, setYagya] = useState<YagyaItem | null>(null);
  const [muhuratDays, setMuhuratDays] = useState<MuhuratDay[]>([]);
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [mode, setMode] = useState('online');
  const [preferredDate, setPreferredDate] = useState(new Date().toISOString().slice(0, 10));
  const [gotra, setGotra] = useState('');
  const [sankalpNames, setSankalpNames] = useState('');
  const [wishes, setWishes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [refCode, setRefCode] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    Promise.all([
      apiFetch<{ yagya: YagyaItem }>(`/api/yagyas/${slug}`),
      apiFetch<{ days: MuhuratDay[] }>('/api/muhurat-14'),
    ])
      .then(([yRes, mRes]) => {
        setYagya(yRes.yagya);
        setMuhuratDays(mRes.days || []);
        const firstGood = mRes.days?.find((d) => d.quality === 'good');
        if (firstGood) setPreferredDate(firstGood.date);
      })
      .catch(() => setYagya(null))
      .finally(() => setLoading(false));
  }, [slug]);

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!yagya || !name.trim() || phone.replace(/\D/g, '').length < 8) {
      setError(t('errInvalidPhone'));
      return;
    }
    setSubmitting(true);
    try {
      const res = await apiFetch<{ reference: string }>('/api/leads', {
        method: 'POST',
        body: JSON.stringify({
          type: 'yagya',
          name: name.trim(),
          phone: phone.trim(),
          details: {
            yagyaName: yagya.nameEn,
            yagyaPrice: yagya.price,
            city: city.trim(),
            mode,
            preferredDate,
            gotra: gotra.trim(),
            sankalpNames: sankalpNames.trim(),
            wishes: wishes.trim(),
          },
        }),
      });
      setRefCode(res.reference);
    } catch (err) {
      setError(err instanceof Error ? err.message : t('errServer'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="max-w-6xl mx-auto px-4 py-12"><div className="h-96 rounded-3xl bg-[#FFF3D6]/70 animate-pulse" /></div>;
  if (!yagya) return <div className="max-w-xl mx-auto px-4 py-16 text-center"><h1 className="font-display text-3xl font-bold">{t('notFoundTitle')}</h1></div>;

  const waNumber = settings.whatsapp || '919935391671';

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      <Link to="/yagya" className="inline-flex items-center gap-1.5 text-sm font-medium text-[#4A4A6A] hover:text-[#1B1B3A]">
        <ArrowLeft className="w-4 h-4" />
        {t('back')} — {t('yagyaTitle')}
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-3xl frosted-card overflow-hidden">
            <img src={yagya.imageUrl} alt={loc(yagya.nameEn, yagya.nameHi)} referrerPolicy="no-referrer" className="w-full aspect-[16/9] object-cover" />
            <div className="p-6 sm:p-8 space-y-4">
              <div className="text-xs text-[#6F6F8C] font-medium">{yagya.groupName} · {loc(yagya.durationEn, yagya.durationHi)}</div>
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1B1B3A]">{loc(yagya.nameEn, yagya.nameHi)}</h1>
              <div className="text-2xl font-bold text-[#E67E00] tabular-nums">{formatInr(yagya.price)}</div>
              <p className="text-sm sm:text-base text-[#4A4A6A] leading-relaxed">{loc(yagya.descriptionEn, yagya.descriptionHi)}</p>
            </div>
          </div>

          <div className="rounded-3xl frosted-card p-6 sm:p-8 space-y-4">
            <h2 className="font-display text-2xl font-bold text-[#1B1B3A]">{t('yagyaProcessTitle')}</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {PROCESS_STEPS.map(([enS, hiS], idx) => (
                <div key={enS} className="rounded-xl bg-[#FFF8EC] border border-[rgba(255,179,0,0.3)] p-3.5 text-center">
                  <div className="text-xs font-semibold text-[#E67E00] tabular-nums">0{idx + 1}</div>
                  <div className="text-sm font-semibold text-[#1B1B3A] mt-0.5">{loc(enS, hiS)}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="rounded-2xl frosted-card p-5">
              <h3 className="font-semibold text-[#1B1B3A] mb-3">Benefits</h3>
              <ul className="space-y-1.5 text-sm text-[#4A4A6A] list-disc pl-4">
                {(loc('en', 'hi') === 'hi' ? yagya.benefitsHi : yagya.benefitsEn).map((b, i) => (
                  <li key={i}>{b}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl frosted-card p-5">
              <h3 className="font-semibold text-[#1B1B3A] mb-3">Samagri Checklist</h3>
              <ul className="space-y-1.5 text-sm text-[#4A4A6A] list-disc pl-4">
                {(loc('en', 'hi') === 'hi' ? yagya.samagriHi : yagya.samagriEn).map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Booking Form + 14-Day Auspicious Date Picker */}
        <div className="lg:col-span-5 rounded-3xl frosted-card p-6 space-y-5">
          <h2 className="font-display text-2xl font-bold text-[#1B1B3A]">{t('bookNow')}</h2>

          {refCode ? (
            <div className="rounded-2xl bg-[#E8F8F5] border border-[#00ACC1]/40 p-6 text-center space-y-3">
              <CheckCircle2 className="w-10 h-10 text-[#00838F] mx-auto" />
              <div className="text-sm font-semibold text-[#1B1B3A]">{t('successLead')}</div>
              <div className="font-mono-num text-2xl font-bold text-[#00695C]">{refCode}</div>
              <a
                href={buildWhatsappUrl(
                  waNumber,
                  `Namaste Swami Naman Maharaj Ji, Yagya Booking Ref: ${refCode}\nService: ${yagya.nameEn}\nName: ${name}\nPhone: ${phone}\nCity: ${city}\nMode: ${mode}\nPreferred Date: ${preferredDate}\nGotra: ${gotra}\nSankalp Names: ${sankalpNames}\nWish: ${wishes}`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#FF9800] text-[#1B1B3A] text-sm font-semibold"
              >
                <MessageCircle className="w-4 h-4" />
                {t('chatWhatsapp')}
              </a>
            </div>
          ) : (
            <form onSubmit={handleBook} className="space-y-4">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-medium text-[#4A4A6A] mb-2">
                  <Calendar className="w-3.5 h-3.5 text-[#FF9800]" />
                  14-Day Panchang Date Picker
                </div>
                <div className="grid grid-cols-2 gap-1.5 max-h-44 overflow-y-auto pr-1">
                  {muhuratDays.map((d) => {
                    const selected = preferredDate === d.date;
                    const qLabel = d.quality === 'good' ? t('muhuratGood') : d.quality === 'avoid' ? t('muhuratAvoid') : t('muhuratAverage');
                    const qColor = d.quality === 'good' ? 'text-[#00695C]' : d.quality === 'avoid' ? 'text-red-700' : 'text-[#8C5B00]';
                    return (
                      <button
                        key={d.date}
                        type="button"
                        onClick={() => setPreferredDate(d.date)}
                        className={`p-2 rounded-xl text-left border text-xs transition cursor-pointer ${
                          selected ? 'bg-[#1B1B3A] text-white border-[#1B1B3A]' : 'bg-white border-[rgba(255,179,0,0.35)] text-[#1B1B3A] hover:bg-[#FFF8EC]'
                        }`}
                      >
                        <div className="font-semibold tabular-nums">{d.date.slice(5)}</div>
                        <div className={`text-[10px] ${selected ? 'text-[#FFD54F]' : qColor}`}>{qLabel} · {d.nakshatra.slice(0, 10)}</div>
                      </button>
                    );
                  })}
                </div>
                <p className="mt-1.5 text-[11px] text-[#6F6F8C] leading-snug">{t('yagyaMuhuratNote')}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input required placeholder={`${t('labelName')} *`} value={name} onChange={(e) => setName(e.target.value)} className="h-11 px-3 rounded-xl border border-[rgba(255,179,0,0.45)] bg-white text-sm" />
                <input required type="tel" placeholder={`${t('labelPhone')} *`} value={phone} onChange={(e) => setPhone(e.target.value)} className="h-11 px-3 rounded-xl border border-[rgba(255,179,0,0.45)] bg-white text-sm" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input placeholder={t('labelCity')} value={city} onChange={(e) => setCity(e.target.value)} className="h-11 px-3 rounded-xl border border-[rgba(255,179,0,0.45)] bg-white text-sm" />
                <select value={mode} onChange={(e) => setMode(e.target.value)} className="h-11 px-3 rounded-xl border border-[rgba(255,179,0,0.45)] bg-white text-sm">
                  <option value="home">{t('modeHome')}</option>
                  <option value="temple">{t('modeTemple')}</option>
                  <option value="online">{t('modeOnline')}</option>
                </select>
              </div>
              <input placeholder={t('labelGotra')} value={gotra} onChange={(e) => setGotra(e.target.value)} className="w-full h-11 px-3 rounded-xl border border-[rgba(255,179,0,0.45)] bg-white text-sm" />
              <input placeholder={t('labelSankalpNames')} value={sankalpNames} onChange={(e) => setSankalpNames(e.target.value)} className="w-full h-11 px-3 rounded-xl border border-[rgba(255,179,0,0.45)] bg-white text-sm" />
              <textarea rows={2} placeholder={t('labelWishes')} value={wishes} onChange={(e) => setWishes(e.target.value)} className="w-full p-3 rounded-xl border border-[rgba(255,179,0,0.45)] bg-white text-sm" />

              {error && <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{error}</p>}
              <button
                type="submit"
                disabled={submitting}
                className="w-full h-12 rounded-xl bg-gradient-to-r from-[#FF9800] to-[#FFB300] text-[#1B1B3A] font-semibold text-sm shadow-sm cursor-pointer"
              >
                {submitting ? t('loading') : t('bookNow')}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

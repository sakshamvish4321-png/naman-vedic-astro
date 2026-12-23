import React, { useState } from 'react';
import { CheckCircle2, MessageCircle, Phone } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PageBanner } from '../components/Layout';
import { apiFetch, buildWhatsappUrl } from '../lib/api';

export const TalkPage: React.FC = () => {
  const { t, loc, settings, imgUrl } = useApp();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [question, setQuestion] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [refCode, setRefCode] = useState('');

  const astrologerPhone = settings.phone || '9935391671';
  const waNumber = settings.whatsapp || '919935391671';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim() || phone.replace(/\D/g, '').length < 8) {
      setError(t('errInvalidPhone'));
      return;
    }
    setSubmitting(true);
    try {
      const res = await apiFetch<{ reference: string }>('/api/leads', {
        method: 'POST',
        body: JSON.stringify({
          type: 'consultation',
          name: name.trim(),
          phone: phone.trim(),
          details: { city: city.trim(), question: question.trim() },
        }),
      });
      setRefCode(res.reference);
    } catch (err) {
      setError(err instanceof Error ? err.message : t('errServer'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <PageBanner imageKey="banner_talk" fallbackImg="/defaults/diya.svg" title={t('talkTitle')} subtitle={t('talkSubtitle')} />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 rounded-3xl frosted-card overflow-hidden">
          <img
            src={imgUrl('swami_ji', '/defaults/swami-ji.svg')}
            alt={settings.astrologerName || 'Swami Naman Maharaj Ji Jyotish'}
            referrerPolicy="no-referrer"
            className="w-full aspect-[4/4] object-cover object-top bg-[#FFF3D6]"
          />
          <div className="p-6 space-y-4">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#1B1B3A]">
                {settings.astrologerName || 'Swami Naman Maharaj Ji Jyotish'}
              </h2>
              <p className="mt-2 text-sm text-[#4A4A6A] leading-relaxed">
                {loc(settings.bioEn || '', settings.bioHi)}
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
              <a
                href={`tel:${astrologerPhone}`}
                className="h-11 rounded-xl bg-[#1B1B3A] text-white text-sm font-semibold flex items-center justify-center gap-2 hover:bg-[#2A2A55]"
              >
                <Phone className="w-4 h-4 text-[#FFB300]" />
                {t('callNow')}
              </a>
              <a
                href={buildWhatsappUrl(waNumber, 'Namaste Swami Naman Maharaj Ji, I would like to request a personal astrology consultation.')}
                target="_blank"
                rel="noopener noreferrer"
                className="h-11 rounded-xl bg-[#FF9800] text-[#1B1B3A] text-sm font-semibold flex items-center justify-center gap-2 hover:bg-[#E67E00]"
              >
                <MessageCircle className="w-4 h-4" />
                {t('chatWhatsapp')}
              </a>
            </div>
            <p className="text-xs text-[#6F6F8C]">{t('disclaimerShort')}</p>
          </div>
        </div>

        <div className="lg:col-span-7 rounded-3xl frosted-card p-6 sm:p-8">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1B1B3A] mb-5">{t('bookNow')}</h2>
          {refCode ? (
            <div className="rounded-2xl bg-[#E8F8F5] border border-[#00ACC1]/40 p-6 text-center space-y-3">
              <CheckCircle2 className="w-10 h-10 text-[#00838F] mx-auto" />
              <div className="text-base font-semibold text-[#1B1B3A]">{t('successLead')}</div>
              <div className="font-mono-num text-xl font-bold text-[#00695C]">{refCode}</div>
              <a
                href={buildWhatsappUrl(waNumber, `Namaste Swami Naman Maharaj Ji, my consultation request reference is ${refCode}. Name: ${name}, Phone: ${phone}, City: ${city}. Question: ${question}`)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1B1B3A] text-white text-sm font-semibold mt-2"
              >
                <MessageCircle className="w-4 h-4 text-[#FFB300]" />
                {t('chatWhatsapp')}
              </a>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#4A4A6A] mb-1.5">{t('labelName')} *</label>
                  <input required value={name} onChange={(e) => setName(e.target.value)} className="w-full h-11 px-3.5 rounded-xl border border-[rgba(255,179,0,0.45)] bg-white text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#4A4A6A] mb-1.5">{t('labelPhone')} *</label>
                  <input required type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full h-11 px-3.5 rounded-xl border border-[rgba(255,179,0,0.45)] bg-white text-sm" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4A4A6A] mb-1.5">{t('labelCity')}</label>
                <input value={city} onChange={(e) => setCity(e.target.value)} className="w-full h-11 px-3.5 rounded-xl border border-[rgba(255,179,0,0.45)] bg-white text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4A4A6A] mb-1.5">{t('labelQuestion')}</label>
                <textarea rows={4} value={question} onChange={(e) => setQuestion(e.target.value)} className="w-full p-3.5 rounded-xl border border-[rgba(255,179,0,0.45)] bg-white text-sm" />
              </div>
              {error && <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{error}</p>}
              <button
                type="submit"
                disabled={submitting}
                className="w-full h-12 rounded-xl bg-gradient-to-r from-[#FF9800] to-[#FFB300] text-[#1B1B3A] font-semibold text-sm shadow-sm hover:opacity-95 disabled:opacity-60 cursor-pointer"
              >
                {submitting ? t('loading') : t('submit')}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

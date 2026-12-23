import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import type { Lang } from '../i18n';

export const LanguageGate: React.FC = () => {
  const { setLang, imgUrl, settings, isAdmin, setShowAdminModal } = useApp();
  const navigate = useNavigate();

  const handleLogoClick = () => {
    if (isAdmin) navigate('/admin');
    else setShowAdminModal(true);
  };

  const options: Array<{ code: Lang; title: string; subtitle: string }> = [
    { code: 'en', title: 'English', subtitle: 'Vedic guidance in English' },
    { code: 'hi', title: 'हिंदी', subtitle: 'वैदिक ज्योतिष हिंदी में' },
    { code: 'hinglish', title: 'Hinglish', subtitle: 'Saral Hindi-English mix' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center p-5 bg-gradient-to-b from-[#FFFFFF] via-[#FFF8EC] to-[#FFEFD0] overflow-y-auto">
      {/* Subtle floating gold dust */}
      <div className="gold-dust-particle w-2 h-2 left-[18%] top-[72%]" style={{ animationDelay: '0s' }} />
      <div className="gold-dust-particle w-2.5 h-2.5 left-[80%] top-[68%]" style={{ animationDelay: '1.6s' }} />
      <div className="gold-dust-particle w-1.5 h-1.5 left-[45%] top-[85%]" style={{ animationDelay: '3s' }} />

      {/* Top corner clickable logo (Admin Entry) */}
      <button
        type="button"
        onClick={handleLogoClick}
        aria-label="Naman Vedic Astro Logo"
        className="fixed top-4 left-4 w-11 h-11 rounded-xl overflow-hidden shadow-md border border-[rgba(255,179,0,0.45)] bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF9800]"
      >
        <img
          src={imgUrl('logo', '/defaults/logo.svg')}
          alt="Naman Vedic Astro"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
      </button>

      <div className="w-full max-w-lg text-center animate-slide-up py-12">
        <div className="mx-auto w-32 h-32 sm:w-36 sm:h-36 rounded-full p-1 bg-gradient-to-tr from-[#FF9800] via-[#FFB300] to-[#FFE082] shadow-xl animate-diya mb-6">
          <div className="w-full h-full rounded-full overflow-hidden bg-[#FFF8EC]">
            <img
              src={imgUrl('swami_ji', '/defaults/swami-ji.svg')}
              alt={settings.astrologerName || 'Swami Naman Maharaj Ji Jyotish'}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-top"
            />
          </div>
        </div>

        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1B1B3A] tracking-tight">
          {settings.siteName || 'Naman Vedic Astro'}
        </h1>
        <p className="mt-1.5 text-sm font-medium text-[#C77800]">
          {settings.astrologerName || 'Swami Naman Maharaj Ji Jyotish'}
        </p>

        <div className="gold-divider my-6 mx-auto max-w-[200px]" />

        <h2 className="text-lg sm:text-xl font-semibold text-[#1B1B3A]" style={{ textWrap: 'balance' }}>
          Choose your language / अपनी भाषा चुनें
        </h2>

        <div className="mt-6 grid grid-cols-1 gap-3.5">
          {options.map((opt) => (
            <button
              key={opt.code}
              type="button"
              onClick={() => setLang(opt.code)}
              className="w-full min-h-[60px] px-6 py-3.5 rounded-2xl frosted-card frosted-card-hover flex items-center justify-between text-left cursor-pointer group"
            >
              <div>
                <div className="text-lg font-semibold text-[#1B1B3A] group-hover:text-[#E67E00] transition-colors">
                  {opt.title}
                </div>
                <div className="text-xs text-[#6F6F8C] mt-0.5">{opt.subtitle}</div>
              </div>
              <span className="text-[#FF9800] text-lg font-semibold" aria-hidden="true">→</span>
            </button>
          ))}
        </div>

        <p className="mt-6 text-xs text-[#6F6F8C]">
          Authentic Lahiri Vedic astrology · Panchang · Remedies · Yagya Booking
        </p>
      </div>
    </div>
  );
};

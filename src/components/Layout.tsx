import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Compass, Flame, Home as HomeIcon, Menu, Phone, ShoppingBag, Sparkles, Sun, X, ChevronDown,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { Lang } from '../i18n';
import { PWAInstallButton, OfflineIndicator } from './PWAInstallButton';
import { AdminLoginModal } from './AdminLoginModal';
import { NamanAiWidget } from './NamanAiWidget';
import { buildWhatsappUrl } from '../lib/api';

const LANG_OPTIONS: Array<{ code: Lang; label: string }> = [
  { code: 'en', label: 'EN' },
  { code: 'hi', label: 'हिं' },
  { code: 'hinglish', label: 'Hing' },
];

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { lang, setLang, t, loc, settings, imgUrl, isAdmin, setShowAdminModal } = useApp();
  const location = useLocation();
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

  const handleLogoClick = () => {
    if (isAdmin) navigate('/admin');
    else setShowAdminModal(true);
  };

  const primaryLinks = [
    { to: '/kundali', label: t('navKundali') },
    { to: '/panchang', label: t('navPanchang') },
    { to: '/yagya', label: t('navYagya') },
    { to: '/shop', label: t('navShop') },
  ];

  const moreLinks = [
    { to: '/matching', label: t('navMatching') },
    { to: '/brihat-kundali', label: t('navBrihat') },
    { to: '/horoscope', label: t('navHoroscope') },
    { to: '/remedies', label: t('navRemedies') },
    { to: '/numerology', label: t('navNumerology') },
    { to: '/vastu', label: t('navVastu') },
    { to: '/talk', label: t('navTalk') },
  ];

  const phone = settings.phone || '9935391671';
  const waUrl = buildWhatsappUrl(settings.whatsapp || '919935391671', 'Namaste Swami Naman Maharaj Ji, I would like to enquire about Vedic astrology guidance.');

  return (
    <div className="min-h-screen flex flex-col">
      {/* Compact single-row sticky header */}
      <header className="sticky top-0 z-30 h-14 bg-white/92 backdrop-blur-md border-b border-[rgba(255,179,0,0.3)] no-print">
        <div className="max-w-7xl mx-auto h-full px-3 sm:px-6 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Clickable logo (Admin Entry) + site name text link (Home) */}
          <div className="flex items-center gap-2.5 min-w-0 shrink-0">
            <button
              type="button"
              onClick={handleLogoClick}
              aria-label={settings.siteName || 'Naman Vedic Astro'}
              className="w-9 h-9 rounded-xl overflow-hidden border border-[rgba(255,179,0,0.5)] bg-[#1B1B3A] shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF9800]"
            >
              <img
                src={imgUrl('logo', '/defaults/logo.svg')}
                alt=""
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </button>
            <Link
              to="/"
              className="font-display text-xl sm:text-2xl font-bold text-[#1B1B3A] whitespace-nowrap shrink-0 hover:text-[#E67E00] transition-colors"
            >
              {settings.siteName || 'Naman Vedic Astro'}
            </Link>
          </div>

          {/* Zone 2: Concise single-line nav links (desktop) */}
          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#4A4A6A]">
            {primaryLinks.map((lnk) => (
              <Link
                key={lnk.to}
                to={lnk.to}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  location.pathname.startsWith(lnk.to)
                    ? 'border-[#FF9800] text-[#1B1B3A] font-semibold'
                    : 'border-transparent hover:text-[#1B1B3A]'
                }`}
              >
                {lnk.label}
              </Link>
            ))}
            <div className="relative">
              <button
                type="button"
                onClick={() => setMoreOpen((v) => !v)}
                onBlur={() => setTimeout(() => setMoreOpen(false), 180)}
                className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 py-1 hover:text-[#1B1B3A] cursor-pointer"
              >
                {t('navMore')}
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
              {moreOpen && (
                <div className="absolute right-0 mt-2 w-52 rounded-xl bg-white border border-[rgba(255,179,0,0.4)] shadow-xl py-1.5 z-40">
                  {moreLinks.map((lnk) => (
                    <Link
                      key={lnk.to}
                      to={lnk.to}
                      onClick={() => setMoreOpen(false)}
                      className="block px-4 py-2 text-sm text-[#1B1B3A] hover:bg-[#FFF8EC]"
                    >
                      {lnk.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </nav>

          {/* Zone 3: Language Switcher + Primary Action / Mobile Menu */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden sm:flex items-center rounded-lg bg-[#FFF8EC] border border-[rgba(255,179,0,0.35)] p-0.5">
              {LANG_OPTIONS.map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => setLang(opt.code)}
                  className={`px-2 py-1 text-xs font-semibold rounded-md transition whitespace-nowrap cursor-pointer ${
                    lang === opt.code ? 'bg-[#1B1B3A] text-white' : 'text-[#4A4A6A] hover:text-[#1B1B3A]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <Link
              to="/talk"
              className="hidden md:inline-flex items-center px-3.5 py-2 rounded-lg bg-[#FF9800] hover:bg-[#E67E00] text-[#1B1B3A] text-xs font-semibold whitespace-nowrap shrink-0 transition"
            >
              {t('navTalk')}
            </Link>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label={t('navMenu')}
              className="lg:hidden w-10 h-10 rounded-lg flex items-center justify-center text-[#1B1B3A] hover:bg-[#FFF8EC]"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex justify-end bg-[#1B1B3A]/45 backdrop-blur-sm no-print">
          <div className="w-72 max-w-[85vw] h-full bg-white shadow-2xl flex flex-col overflow-y-auto p-5">
            <div className="flex items-center justify-between pb-4 border-b border-[rgba(255,179,0,0.3)]">
              <span className="font-display text-xl font-bold text-[#1B1B3A]">
                {settings.siteName || 'Naman Vedic Astro'}
              </span>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label={t('navClose')}
                className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-[#FFF8EC]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-4 flex items-center gap-1.5">
              {LANG_OPTIONS.map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => setLang(opt.code)}
                  className={`flex-1 py-2 text-xs font-semibold rounded-lg border transition ${
                    lang === opt.code
                      ? 'bg-[#1B1B3A] text-white border-[#1B1B3A]'
                      : 'bg-[#FFF8EC] text-[#1B1B3A] border-[rgba(255,179,0,0.4)]'
                  }`}
                >
                  {opt.label === 'EN' ? 'English' : opt.label === 'हिं' ? 'हिंदी' : 'Hinglish'}
                </button>
              ))}
            </div>

            <nav className="mt-5 flex flex-col gap-1">
              {[{ to: '/', label: t('navHome') }, ...primaryLinks, ...moreLinks].map((lnk) => (
                <Link
                  key={lnk.to}
                  to={lnk.to}
                  onClick={() => setDrawerOpen(false)}
                  className={`px-3 py-2.5 rounded-xl text-sm font-medium ${
                    location.pathname === lnk.to ? 'bg-[#FFF3D6] text-[#1B1B3A] font-semibold' : 'text-[#4A4A6A] hover:bg-[#FFF8EC]'
                  }`}
                >
                  {lnk.label}
                </Link>
              ))}
            </nav>

            <div className="mt-auto pt-5 border-t border-[rgba(255,179,0,0.3)] space-y-2.5">
              <PWAInstallButton />
              <a
                href={`tel:${phone}`}
                className="w-full h-11 rounded-xl bg-[#1B1B3A] text-white text-sm font-semibold flex items-center justify-center gap-2"
              >
                <Phone className="w-4 h-4 text-[#FFB300]" />
                {t('callNow')}
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 pb-20 lg:pb-0">{children}</main>

      {/* Footer */}
      <footer
        className="mt-16 bg-[#1B1B3A] text-white relative overflow-hidden no-print"
      >
        <div
          className="absolute inset-0 opacity-[0.06] bg-cover bg-center pointer-events-none"
          style={{ backgroundImage: `url(${imgUrl('footer_bg', '/defaults/lotus.svg')})` }}
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2 space-y-3">
            <div className="font-display text-2xl font-bold text-[#FFD54F]">
              {settings.siteName || 'Naman Vedic Astro'}
            </div>
            <div className="text-sm font-medium text-white/90">
              {settings.astrologerName || 'Swami Naman Maharaj Ji Jyotish'}
            </div>
            <p className="text-xs text-white/75 leading-relaxed max-w-md">
              {loc(settings.footerTextEn || t('disclaimerShort'), settings.footerTextHi)}
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-2">
              {LANG_OPTIONS.map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => setLang(opt.code)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                    lang === opt.code
                      ? 'bg-[#FF9800] text-[#1B1B3A] border-[#FF9800] font-semibold'
                      : 'border-white/25 text-white/80 hover:border-white/50'
                  }`}
                >
                  {opt.code === 'en' ? 'English' : opt.code === 'hi' ? 'हिंदी' : 'Hinglish'}
                </button>
              ))}
              <PWAInstallButton />
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#FFD54F] mb-3">{t('quickLinks')}</h3>
            <ul className="space-y-2 text-xs text-white/80">
              <li><Link to="/kundali" className="hover:text-[#FFD54F]">{t('navKundali')}</Link></li>
              <li><Link to="/matching" className="hover:text-[#FFD54F]">{t('navMatching')}</Link></li>
              <li><Link to="/brihat-kundali" className="hover:text-[#FFD54F]">{t('navBrihat')}</Link></li>
              <li><Link to="/panchang" className="hover:text-[#FFD54F]">{t('navPanchang')}</Link></li>
              <li><Link to="/horoscope" className="hover:text-[#FFD54F]">{t('navHoroscope')}</Link></li>
              <li><Link to="/numerology" className="hover:text-[#FFD54F]">{t('navNumerology')}</Link></li>
              <li><Link to="/vastu" className="hover:text-[#FFD54F]">{t('navVastu')}</Link></li>
              <li><Link to="/remedies" className="hover:text-[#FFD54F]">{t('navRemedies')}</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#FFD54F] mb-3">{t('contactUs')}</h3>
            <ul className="space-y-2 text-xs text-white/80">
              <li><a href={`tel:${phone}`} className="hover:text-[#FFD54F] tabular-nums">{phone}</a></li>
              <li><a href={waUrl} target="_blank" rel="noopener noreferrer" className="hover:text-[#FFD54F]">{t('chatWhatsapp')}</a></li>
              <li>{loc(settings.address || 'Varanasi & Online Worldwide', settings.addressHi)}</li>
              <li className="pt-2 flex gap-3">
                <Link to="/privacy" className="underline hover:text-[#FFD54F]">{t('navPrivacy')}</Link>
                <Link to="/disclaimer" className="underline hover:text-[#FFD54F]">{t('navDisclaimer')}</Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="relative border-t border-white/10 py-4 text-center text-xs text-white/60">
          © {new Date().getFullYear()} {settings.siteName || 'Naman Vedic Astro'}. {t('allRights')}
        </div>
      </footer>

      {/* Mobile bottom tab bar (compact 52px so header 56px + bar 52px stays <= 15% of viewport) */}
      <nav
        aria-label="Mobile Navigation"
        className="fixed bottom-0 left-0 right-0 z-30 lg:hidden h-[54px] bg-white/95 backdrop-blur-md border-t border-[rgba(255,179,0,0.35)] grid grid-cols-5 items-center no-print"
      >
        {[
          { to: '/', label: t('navHome'), Icon: HomeIcon },
          { to: '/kundali', label: t('navKundali'), Icon: Sparkles },
          { to: '/panchang', label: t('navPanchang'), Icon: Sun },
          { to: '/yagya', label: t('navYagya'), Icon: Flame },
          { to: '/shop', label: t('navShop'), Icon: ShoppingBag },
        ].map(({ to, label, Icon }) => {
          const active = to === '/' ? location.pathname === '/' : location.pathname.startsWith(to);
          return (
            <Link
              key={to}
              to={to}
              className={`flex flex-col items-center justify-center h-full text-[10px] font-medium ${
                active ? 'text-[#E67E00] font-semibold' : 'text-[#6F6F8C]'
              }`}
            >
              <Icon className="w-4 h-4 mb-0.5" />
              <span className="truncate max-w-[64px]">{label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Modals & Floating Helpers */}
      <AdminLoginModal />
      <NamanAiWidget />
      <OfflineIndicator />
    </div>
  );
};

export const PageBanner: React.FC<{
  imageKey: string;
  fallbackImg: string;
  title: string;
  subtitle: string;
}> = ({ imageKey, fallbackImg, title, subtitle }) => {
  const { imgUrl } = useApp();
  return (
    <section className="relative overflow-hidden bg-[#1B1B3A] text-white no-print">
      <img
        src={imgUrl(imageKey, fallbackImg)}
        alt={title}
        referrerPolicy="no-referrer"
        className="w-full h-44 sm:h-52 object-cover opacity-35"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#1B1B3A] via-[#1B1B3A]/65 to-[#1B1B3A]/35" />
      <div className="absolute inset-0 max-w-7xl mx-auto px-4 sm:px-6 flex flex-col justify-end pb-6 sm:pb-8">
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white" style={{ textWrap: 'balance' }}>
          {title}
        </h1>
        <p className="mt-1.5 text-sm sm:text-base text-white/85 max-w-2xl">{subtitle}</p>
      </div>
    </section>
  );
};

export const AiStatusLabel: React.FC<{ aiAnswered?: boolean | null }> = ({ aiAnswered }) => {
  const { t } = useApp();
  if (aiAnswered === undefined || aiAnswered === null) return null;
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4A4A6A]">
      <Compass className="w-3.5 h-3.5 text-[#00ACC1]" />
      {aiAnswered ? t('statusAiAnswered') : t('statusCalculatedOnly')}
    </span>
  );
};

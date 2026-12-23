import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, ChevronLeft, ChevronRight, MessageCircle, Phone, Sun } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { apiFetch, buildWhatsappUrl, formatInr } from '../lib/api';

interface PanchangMini {
  date: string;
  vara: { en: string; hi: string };
  tithi: { name: string; paksha: string };
  nakshatra: { name: string; hi: string };
  sunrise: string;
  sunset: string;
  rahuKaal: { start: string; end: string };
}

export const HomePage: React.FC = () => {
  const { t, loc, settings, imgUrl, slides, gallery, faqs, testimonials, featuredProducts, featuredYagyas } = useApp();
  const [slideIdx, setSlideIdx] = useState(0);
  const [panchang, setPanchang] = useState<PanchangMini | null>(null);
  const [openFaq, setOpenFaq] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<{ panchang: PanchangMini }>('/api/panchang')
      .then((res) => setPanchang(res.panchang))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (slides.length <= 1) return;
    const id = setInterval(() => setSlideIdx((i) => (i + 1) % slides.length), 6000);
    return () => clearInterval(id);
  }, [slides.length]);

  const activeSlide = slides[slideIdx] || {
    titleEn: 'Authentic Vedic Jyotish Guidance',
    titleHi: 'प्रामाणिक वैदिक ज्योतिष मार्गदर्शन',
    subtitleEn: 'Real astronomical Janam Kundali, Panchang, and sacred Yagya booking.',
    subtitleHi: 'सटीक खगोलीय जन्म कुंडली, पंचांग एवं वैदिक यज्ञ बुकिंग।',
    imageUrl: '/defaults/hero-1.svg',
    ctaLabelEn: 'Explore Janam Kundali',
    ctaLabelHi: 'जन्म कुंडली देखें',
    ctaLink: '/kundali',
  };

  const services = [
    { key: 'service_kundali', fallback: '/defaults/zodiac-wheel.svg', title: t('homeService1Title'), desc: t('homeService1Desc'), to: '/kundali' },
    { key: 'service_numerology', fallback: '/defaults/numerology.svg', title: t('homeService2Title'), desc: t('homeService2Desc'), to: '/numerology' },
    { key: 'service_remedies', fallback: '/defaults/gemstones.svg', title: t('homeService3Title'), desc: t('homeService3Desc'), to: '/remedies' },
    { key: 'service_vastu', fallback: '/defaults/vastu.svg', title: t('homeService4Title'), desc: t('homeService4Desc'), to: '/vastu' },
    { key: 'service_matching', fallback: '/defaults/matching.svg', title: t('homeService5Title'), desc: t('homeService5Desc'), to: '/matching' },
  ];

  const waBase = settings.whatsapp || '919935391671';
  const phone = settings.phone || '9935391671';

  return (
    <div className="animate-fade-in">
      {/* Hero Image Slider */}
      <section className="relative bg-[#1B1B3A] overflow-hidden">
        <div className="relative h-[360px] sm:h-[440px] lg:h-[480px] w-full">
          <img
            src={activeSlide.imageUrl}
            alt={loc(activeSlide.titleEn, activeSlide.titleHi)}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover opacity-80 transition-opacity duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1B1B3A]/90 via-[#1B1B3A]/45 to-[#1B1B3A]/20" />
          <div className="absolute inset-0 max-w-7xl mx-auto px-4 sm:px-6 flex flex-col justify-center">
            <div className="max-w-xl">
              <h1
                className="font-display text-3xl sm:text-5xl font-bold text-white leading-tight"
                style={{ textWrap: 'balance' }}
              >
                {loc(activeSlide.titleEn, activeSlide.titleHi)}
              </h1>
              <p className="mt-3 text-sm sm:text-base text-white/90 leading-relaxed">
                {loc(activeSlide.subtitleEn, activeSlide.subtitleHi)}
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  to={activeSlide.ctaLink || '/kundali'}
                  className="px-5 py-3 rounded-xl bg-gradient-to-r from-[#FF9800] to-[#FFB300] text-[#1B1B3A] font-semibold text-sm shadow-md hover:opacity-95 transition whitespace-nowrap"
                >
                  {loc(activeSlide.ctaLabelEn, activeSlide.ctaLabelHi)}
                </Link>
                <Link
                  to="/talk"
                  className="px-5 py-3 rounded-xl bg-white/15 backdrop-blur-sm text-white border border-white/30 font-semibold text-sm hover:bg-white/25 transition whitespace-nowrap"
                >
                  {t('navTalk')}
                </Link>
              </div>
            </div>
          </div>

          {slides.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous slide"
                onClick={() => setSlideIdx((i) => (i - 1 + slides.length) % slides.length)}
                className="hidden sm:flex absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/20 hover:bg-white/35 text-white items-center justify-center backdrop-blur-sm cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                aria-label="Next slide"
                onClick={() => setSlideIdx((i) => (i + 1) % slides.length)}
                className="hidden sm:flex absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/20 hover:bg-white/35 text-white items-center justify-center backdrop-blur-sm cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                {slides.map((s, i) => (
                  <button
                    key={s.id}
                    type="button"
                    aria-label={`Slide ${i + 1}`}
                    onClick={() => setSlideIdx(i)}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      i === slideIdx ? 'w-7 bg-[#FFB300]' : 'w-2 bg-white/55'
                    }`}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      {/* Live Panchang Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 -mt-6 relative z-10">
        <Link
          to="/panchang"
          className="block rounded-2xl frosted-card frosted-card-hover p-4 sm:px-6 sm:py-4"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-sm font-semibold text-[#1B1B3A]">
              <Sun className="w-5 h-5 text-[#FF9800] shrink-0" />
              <span>{t('homePanchangStripTitle')}</span>
              {panchang && (
                <span className="text-xs font-normal text-[#6F6F8C] tabular-nums">
                  · {panchang.date}
                </span>
              )}
            </div>
            {panchang ? (
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs sm:text-sm text-[#4A4A6A] tabular-nums">
                <span><strong className="text-[#1B1B3A]">Tithi:</strong> {panchang.tithi.paksha.split(' ')[0]} {panchang.tithi.name}</span>
                <span><strong className="text-[#1B1B3A]">Nakshatra:</strong> {loc(panchang.nakshatra.name, panchang.nakshatra.hi)}</span>
                <span><strong className="text-[#1B1B3A]">Rahu Kaal:</strong> {panchang.rahuKaal.start}–{panchang.rahuKaal.end}</span>
                <span><strong className="text-[#1B1B3A]">Sunrise:</strong> {panchang.sunrise}</span>
              </div>
            ) : (
              <div className="h-4 w-64 rounded bg-[#FFF3D6] animate-pulse" />
            )}
          </div>
        </Link>
      </section>

      {/* 5 Core Service Cards */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-[#C77800] tracking-wide">{t('homeServicesEyebrow')}</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#1B1B3A] mt-1">
              {loc(settings.homeServicesTitleEn || 'Core Jyotish Services', settings.homeServicesTitleHi)}
            </h2>
          </div>
          <Link to="/brihat-kundali" className="text-sm font-semibold text-[#00838F] hover:underline whitespace-nowrap">
            {t('navBrihat')} →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {services.map((svc) => (
            <div key={svc.key} className="rounded-2xl frosted-card frosted-card-hover overflow-hidden flex flex-col">
              <Link to={svc.to} className="block aspect-[16/10] bg-[#FFF8EC] overflow-hidden">
                <img
                  src={imgUrl(svc.key, svc.fallback)}
                  alt={svc.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </Link>
              <div className="p-5 flex-1 flex flex-col">
                <Link to={svc.to} className="font-display text-2xl font-bold text-[#1B1B3A] hover:text-[#E67E00] transition-colors">
                  {svc.title}
                </Link>
                <p className="mt-1.5 text-sm text-[#4A4A6A] leading-relaxed flex-1">{svc.desc}</p>
                <div className="mt-4 pt-3 border-t border-[rgba(27,27,58,0.06)] flex items-center gap-2.5">
                  <Link
                    to={svc.to}
                    className="flex-1 h-10 rounded-xl bg-[#1B1B3A] text-white text-xs font-semibold flex items-center justify-center hover:bg-[#2B2B56] transition whitespace-nowrap"
                  >
                    {t('viewDetails')}
                  </Link>
                  <a
                    href={buildWhatsappUrl(waBase, `Namaste Swami Naman Maharaj Ji, I would like to enquire about ${svc.title}.`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 h-10 rounded-xl border border-[rgba(255,179,0,0.55)] bg-[#FFF8EC] text-[#1B1B3A] text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-[#FFEAC2] transition whitespace-nowrap"
                  >
                    <MessageCircle className="w-3.5 h-3.5 text-[#00838F]" />
                    WhatsApp
                  </a>
                </div>
              </div>
            </div>
          ))}

          {/* Quick Astrologer Calculators Hub Card */}
          <div className="rounded-2xl bg-[#1B1B3A] text-white p-6 flex flex-col justify-between">
            <div>
              <h3 className="font-display text-2xl font-bold text-[#FFD54F]">{t('homeQuickTools')}</h3>
              <p className="mt-2 text-sm text-white/80 leading-relaxed">
                Explore authentic Lahiri calculations directly on your phone.
              </p>
              <div className="mt-5 grid grid-cols-2 gap-2.5 text-xs font-medium">
                {[
                  ['/panchang', t('navPanchang')],
                  ['/horoscope', t('navHoroscope')],
                  ['/brihat-kundali', t('navBrihat')],
                  ['/matching', t('navMatching')],
                  ['/numerology', t('navNumerology')],
                  ['/vastu', t('navVastu')],
                ].map(([to, label]) => (
                  <Link
                    key={to}
                    to={to}
                    className="px-3 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-center transition"
                  >
                    {label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Swami Ji Introduction */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="rounded-3xl frosted-card overflow-hidden grid grid-cols-1 md:grid-cols-12 items-stretch">
          <div className="md:col-span-5 bg-[#FFF3D6] min-h-[300px]">
            <img
              src={imgUrl('swami_ji', '/defaults/swami-ji.svg')}
              alt={settings.astrologerName || 'Swami Naman Maharaj Ji Jyotish'}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-top"
            />
          </div>
          <div className="md:col-span-7 p-6 sm:p-10 flex flex-col justify-center">
            <p className="text-xs font-semibold text-[#C77800]">{t('homeMeetSwami')}</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#1B1B3A] mt-1">
              {settings.astrologerName || 'Swami Naman Maharaj Ji Jyotish'}
            </h2>
            <p className="mt-4 text-sm sm:text-base text-[#4A4A6A] leading-relaxed">
              {loc(settings.bioEn || '', settings.bioHi)}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={`tel:${phone}`}
                className="px-5 py-3 rounded-xl bg-[#1B1B3A] text-white text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#2C2C59] transition"
              >
                <Phone className="w-4 h-4 text-[#FFB300]" />
                {t('callNow')}
              </a>
              <a
                href={buildWhatsappUrl(waBase, 'Namaste Swami Naman Maharaj Ji, I would like to book a consultation.')}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-3 rounded-xl bg-[#FF9800] text-[#1B1B3A] text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#E67E00] transition"
              >
                <MessageCircle className="w-4 h-4" />
                {t('chatWhatsapp')}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      {featuredProducts.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
          <div className="mb-8 flex items-end justify-between gap-4">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#1B1B3A]">
              {loc(settings.homeProductsTitleEn || t('shopTitle'), settings.homeProductsTitleHi)}
            </h2>
            <Link to="/shop" className="text-sm font-semibold text-[#E67E00] hover:underline whitespace-nowrap">
              {t('viewAll')} →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {featuredProducts.slice(0, 6).map((p) => (
              <Link key={p.id} to={`/shop/${p.slug}`} className="rounded-2xl frosted-card frosted-card-hover overflow-hidden flex flex-col">
                <div className="aspect-[4/3] bg-[#FFF8EC] overflow-hidden">
                  <img src={p.imageUrl} alt={loc(p.nameEn, p.nameHi)} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                </div>
                <div className="p-4 flex-1 flex flex-col">
                  <div className="text-xs text-[#6F6F8C]">{p.category} · {p.certified ? t('statusCertified') : t('statusInStock')}</div>
                  <h3 className="mt-1 text-base font-semibold text-[#1B1B3A] line-clamp-2">{loc(p.nameEn, p.nameHi)}</h3>
                  <div className="mt-auto pt-3 text-base font-bold text-[#1B1B3A] tabular-nums">{formatInr(p.price)}</div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Featured Yagyas */}
      {featuredYagyas.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
          <div className="mb-8 flex items-end justify-between gap-4">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#1B1B3A]">
              {loc(settings.homeYagyaTitleEn || t('yagyaTitle'), settings.homeYagyaTitleHi)}
            </h2>
            <Link to="/yagya" className="text-sm font-semibold text-[#E67E00] hover:underline whitespace-nowrap">
              {t('viewAll')} →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {featuredYagyas.slice(0, 6).map((y) => (
              <Link key={y.id} to={`/yagya/${y.slug}`} className="rounded-2xl frosted-card frosted-card-hover overflow-hidden flex flex-col">
                <div className="aspect-[16/10] bg-[#FFF8EC] overflow-hidden">
                  <img src={y.imageUrl} alt={loc(y.nameEn, y.nameHi)} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                </div>
                <div className="p-4 flex-1 flex flex-col">
                  <div className="text-xs text-[#6F6F8C]">{y.groupName} · {loc(y.durationEn, y.durationHi)}</div>
                  <h3 className="mt-1 text-base font-semibold text-[#1B1B3A]">{loc(y.nameEn, y.nameHi)}</h3>
                  <div className="mt-auto pt-3 flex items-center justify-between">
                    <span className="text-base font-bold text-[#1B1B3A] tabular-nums">{formatInr(y.price)}</span>
                    <span className="text-xs font-semibold text-[#00838F]">{t('bookNow')} →</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Gallery */}
      {gallery.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#1B1B3A] mb-6">{t('homeGalleryTitle')}</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {gallery.slice(0, 6).map((g) => (
              <figure key={g.id} className="rounded-2xl frosted-card overflow-hidden">
                <img src={g.imageUrl} alt={loc(g.captionEn, g.captionHi)} referrerPolicy="no-referrer" className="w-full aspect-[4/3] object-cover" />
                <figcaption className="px-3.5 py-2.5 text-xs font-medium text-[#4A4A6A] truncate">
                  {loc(g.captionEn, g.captionHi)}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      {/* Testimonials */}
      {testimonials.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#1B1B3A] mb-6">{t('homeTestimonialsTitle')}</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {testimonials.map((item) => (
              <div key={item.id} className="rounded-2xl frosted-card p-6 flex flex-col justify-between">
                <p className="text-sm text-[#4A4A6A] leading-relaxed">“{loc(item.quoteEn, item.quoteHi)}”</p>
                <div className="mt-4 pt-3 border-t border-[rgba(27,27,58,0.06)] flex items-center gap-3">
                  {item.photoUrl ? (
                    <img src={item.photoUrl} alt={item.name} referrerPolicy="no-referrer" className="w-10 h-10 rounded-full object-cover" />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-[#FFF3D6] text-[#1B1B3A] font-semibold text-sm flex items-center justify-center">
                      {item.name.slice(0, 1)}
                    </div>
                  )}
                  <div>
                    <div className="text-sm font-semibold text-[#1B1B3A]">{item.name}</div>
                    <div className="text-xs text-[#6F6F8C]">{item.city}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* FAQs */}
      {faqs.length > 0 && (
        <section className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#1B1B3A] mb-6 text-center">{t('homeFaqTitle')}</h2>
          <div className="space-y-3">
            {faqs.map((f) => {
              const isOpen = openFaq === f.id;
              return (
                <div key={f.id} className="rounded-2xl frosted-card overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : f.id)}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 cursor-pointer"
                  >
                    <span className="text-sm sm:text-base font-semibold text-[#1B1B3A]">{loc(f.questionEn, f.questionHi)}</span>
                    <ChevronDown className={`w-4 h-4 text-[#FF9800] shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm text-[#4A4A6A] leading-relaxed border-t border-[rgba(27,27,58,0.06)] pt-3">
                      {loc(f.answerEn, f.answerHi)}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};

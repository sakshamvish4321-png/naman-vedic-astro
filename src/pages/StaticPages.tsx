import React from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export const PrivacyPage: React.FC = () => {
  const { t, lang } = useApp();
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-5">
      <h1 className="font-display text-4xl font-bold text-[#1B1B3A]">{t('navPrivacy')}</h1>
      <div className="rounded-3xl frosted-card p-6 sm:p-8 text-sm text-[#4A4A6A] leading-relaxed space-y-4">
        {lang === 'hi' ? (
          <>
            <p>आपके जन्म विवरण (तिथि, समय, जन्म स्थान) केवल तात्कालिक वैदिक गणना के लिए उपयोग किए जाते हैं और सर्वर लॉग में सहेजे नहीं जाते।</p>
            <p>परामर्श या यज्ञ बुकिंग फ़ॉर्म में दिया गया नाम व फ़ोन नंबर केवल स्वामी नमन महाराज जी ज्योतिष द्वारा संपर्क करने हेतु स्थानीय डेटाबेस में सुरक्षित रखा जाता है।</p>
            <p>आप किसी भी समय अपने विवरण हटाने हेतु संपर्क कर सकते हैं।</p>
          </>
        ) : lang === 'hinglish' ? (
          <>
            <p>Aapki birth details (date, time, city) sirf real-time astrology calculation ke liye use hoti hain aur logs mein save nahi ki jaati.</p>
            <p>Consultation ya Yagya booking form mein diya gaya naam aur phone number sirf Swami Naman Maharaj Ji Jyotish se sampark ke liye store hota hai.</p>
            <p>Aap kabhi bhi apni details delete karwane ke liye sampark kar sakte hain.</p>
          </>
        ) : (
          <>
            <p>Birth details (date, time, and birthplace) entered in our calculators are processed purely to compute Vedic charts and are never logged or sold to third parties.</p>
            <p>Contact details submitted through the consultation, Yagya booking, or Vastu forms are stored locally in the site database solely so Swami Naman Maharaj Ji Jyotish can respond to your request.</p>
            <p>You may request removal of your submitted contact record at any time via WhatsApp or phone.</p>
          </>
        )}
      </div>
    </div>
  );
};

export const DisclaimerPage: React.FC = () => {
  const { t, lang } = useApp();
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-5">
      <h1 className="font-display text-4xl font-bold text-[#1B1B3A]">{t('disclaimerTitle')}</h1>
      <div className="rounded-3xl frosted-card p-6 sm:p-8 text-sm text-[#4A4A6A] leading-relaxed space-y-4">
        <p>{t('disclaimerShort')}</p>
        {lang === 'hi' ? (
          <p>किसी भी चिकित्सीय, कानूनी या वित्तीय निर्णय के लिए कृपया योग्य पेशेवर से परामर्श लें। वैदिक ज्योतिष पारंपरिक आध्यात्मिक मार्गदर्शन और आत्म-जागरूकता का माध्यम है।</p>
        ) : (
          <p>Astrology readings, gemstone suggestions, Vastu notes, numerology analyses, and Yagya rituals are not substitutes for qualified medical, legal, or financial advice.</p>
        )}
      </div>
    </div>
  );
};

export const NotFoundPage: React.FC = () => {
  const { t } = useApp();
  return (
    <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-5">
      <img src="/defaults/om.svg" alt="" className="w-28 h-28 mx-auto rounded-2xl shadow-sm" />
      <h1 className="font-display text-4xl font-bold text-[#1B1B3A]">404 — {t('notFoundTitle')}</h1>
      <p className="text-sm text-[#4A4A6A]">{t('notFoundBody')}</p>
      <Link to="/" className="inline-flex px-6 py-3 rounded-xl bg-gradient-to-r from-[#FF9800] to-[#FFB300] text-[#1B1B3A] font-semibold text-sm">
        {t('returnHome')}
      </Link>
    </div>
  );
};

export type Lang = 'en' | 'hi' | 'hinglish';

interface FallbackReply {
  reply: string;
  suggestions: string[];
  route?: string;
}

const lastUsedIndex = new Map<string, number>();

function pickNonRepeating(key: string, options: string[]): string {
  const prev = lastUsedIndex.get(key) ?? -1;
  const idx = options.length > 1 ? (prev + 1) % options.length : 0;
  lastUsedIndex.set(key, idx);
  return options[idx];
}

export function getAssistantFallback(message: string, lang: Lang, sessionKey = 'global'): FallbackReply {
  const m = (message || '').toLowerCase();

  const topics: Array<{ id: string; re: RegExp; route?: string; en: string[]; hi: string[]; hinglish: string[] }> = [
    {
      id: 'rahu',
      re: /rahu|panchang|muhurat|tithi|nakshatra|राहु|पंचांग|मुहूर्त|तिथि|नक्षत्र/,
      route: '/panchang',
      en: [
        'You can check today’s live Rahu Kaal, Tithi, Nakshatra, Abhijit Muhurta, and sunrise/sunset timings on the Panchang page for your city.',
        'Open the Panchang calculator to view accurate Lahiri-based daily timings, Gulika Kaal, and the live Rahu Kaal progress bar.',
      ],
      hi: [
        'आज का राहु काल, तिथि, नक्षत्र, अभिजित मुहूर्त और सूर्योदय-सूर्यास्त देखने के लिए पंचांग पेज खोलें।',
        'अपने शहर का सटीक दैनिक पंचांग और लाइव राहु काल बार पंचांग अनुभाग में उपलब्ध है।',
      ],
      hinglish: [
        'Aaj ka live Rahu Kaal, Tithi, Nakshatra aur Abhijit Muhurta aap Panchang page par apni city select karke dekh sakte hain.',
        'Panchang section kholein — wahan accurate sunrise, sunset aur Rahu Kaal progress bar mil jayega.',
      ],
    },
    {
      id: 'rashifal',
      re: /rashifal|horoscope|rashi|zodiac|राशिफल|राशि/,
      route: '/horoscope',
      en: [
        'Visit the Horoscope section to read Daily, Weekly, and Monthly guidance for all 12 Rashis based on real planetary transits.',
        'Choose your Moon sign (Rashi) on our Horoscope page for freshly calculated transit insights.',
      ],
      hi: [
        'सभी 12 राशियों का दैनिक, साप्ताहिक और मासिक राशिफल वास्तविक ग्रह गोचर के आधार पर राशिफल पेज पर उपलब्ध है।',
        'अपनी चंद्र राशि चुनें और आज का ताज़ा मार्गदर्शन देखें।',
      ],
      hinglish: [
        'Sabhi 12 rashiyon ka Daily, Weekly aur Monthly rashifal real transits ke basis par Horoscope page par dekhein.',
        'Apni Rashi select karein aur aaj ka fresh transit guidance padhein.',
      ],
    },
    {
      id: 'gemstone',
      re: /gemstone|ratna|neelam|pukhraj|rudraksha|mala|yantra|shop|store|buy|रत्न|नीलम|पुखराज|रुद्राक्ष|यंत्र|स्टोर/,
      route: '/shop',
      en: [
        'Always verify gemstones against your birth chart before wearing. Browse our Certified Vedic Remedies shop or check the Remedies calculator first.',
        'We offer lab-certified gemstones (Neelam, Pukhraj, Manik, Moti, Emerald, Opal) and Nepal Rudraksha with direct WhatsApp ordering.',
      ],
      hi: [
        'कोई भी रत्न धारण करने से पहले जन्म कुंडली की जांच अवश्य कराएं। आप हमारा प्रमाणित वैदिक उपाय स्टोर या उपाय कैलकुलेटर देख सकते हैं।',
        'हमारे स्टोर में लैब-प्रमाणित रत्न, नेपाल रुद्राक्ष, माला और यंत्र WhatsApp ऑर्डर सुविधा के साथ उपलब्ध हैं।',
      ],
      hinglish: [
        'Koi bhi gemstone pehenne se pehle apni Janam Kundali zaroor check karein. Certified Vedic Remedies shop ya Remedies calculator dekhein.',
        'Neelam, Pukhraj, Manik, Moti, Emerald aur Nepal Rudraksha lab certificate ke saath WhatsApp par order kar sakte hain.',
      ],
    },
    {
      id: 'matching',
      re: /milan|matching|marriage|shaadi|guna|manglik|कुंडली मिलान|विवाह|शादी|गुण|मांगलिक/,
      route: '/matching',
      en: [
        'Use the 36-Guna Kundali Milan tool to compare Ashtakoota scores, Nadi/Bhakoot dosha notes, and Manglik status for both charts.',
        'Our marriage matching calculator computes real astronomical Moon positions and explains all 8 kootas clearly.',
      ],
      hi: [
        'वर और वधू की कुंडली का 36 गुण अष्टकूट मिलान, नाड़ी/भकूट दोष और मांगलिक स्थिति देखने के लिए कुंडली मिलान पेज खोलें।',
        'यहाँ दोनों जन्म विवरण भरकर सटीक खगोलीय मिलान रिपोर्ट तुरंत प्राप्त की जा सकती है।',
      ],
      hinglish: [
        'Boy aur girl details daalkar 36-Guna Ashtakoota Kundali Milan, Nadi/Bhakoot warnings aur Manglik check abhi karein.',
        'Marriage Matching page par sabhi 8 kootas ka exact mathematical score turant mil jata hai.',
      ],
    },
    {
      id: 'numerology',
      re: /numerology|mulank|bhagyank|lo shu|business name|mobile number|अंक|मूलांक|भाग्यांक/,
      route: '/numerology',
      en: [
        'Open the Numerology calculator to explore your Mulank, Bhagyank, Chaldean/Pythagorean name number, Lo Shu grid, and business spelling suggestions.',
        'Our Ank Jyotish tool also evaluates mobile number vibration and your current Personal Year.',
      ],
      hi: [
        'मूलांक, भाग्यांक, नामांक (Chaldean/Pythagorean), लो-शू ग्रिड और व्यापारिक नाम विश्लेषण के लिए अंक ज्योतिष पेज खोलें।',
        'आप मोबाइल नंबर की कंपन संख्या और व्यक्तिगत वर्ष भी यहाँ देख सकते हैं।',
      ],
      hinglish: [
        'Numerology calculator mein Mulank, Bhagyank, Lo Shu grid, mobile vibration aur business name spelling suggestions milenge.',
        'Chaldean aur Pythagorean dono systems ke saath apna name number check karein.',
      ],
    },
    {
      id: 'vastu',
      re: /vastu|direction|entrance|kitchen|toilet|home|office|वास्तु|दिशा/,
      route: '/vastu',
      en: [
        'Try our Vastu compass tool to evaluate entrance and room directions with practical, non-structural remedies.',
        'Visit the Vastu page to check your 8-direction energy score out of 100 and book a consultation with Swami Ji.',
      ],
      hi: [
        'मुख्य द्वार व कमरों की दिशा के अनुसार बिना तोड़-फोड़ वाले सरल वास्तु उपाय जानने के लिए वास्तु पेज खोलें।',
        'आप 8-दिशा वास्तु कम्पास और स्कोर तुरंत देख सकते हैं और परामर्श बुक कर सकते हैं।',
      ],
      hinglish: [
        'Vastu compass tool se apne ghar ya office ke directions check karein aur non-structural remedies dekhein.',
        '8-direction SVG compass ke saath 100 mein se score aur Swami Ji se consultation book karein.',
      ],
    },
    {
      id: 'yagya',
      re: /yagya|puja|havan|shanti|rudrabhishek|book|यज्ञ|पूजा|हवन|शांति|बुकिंग/,
      route: '/yagya',
      en: [
        'We offer 21 Vedic Yagya and Puja services including Navgraha Shanti, Rudrabhishek, Mahamrityunjaya, and Griha Pravesh at home, temple, or online.',
        'Open the Yagya page to view the 6-step ceremony process, check the 14-day auspicious date picker, and save your booking with a reference number.',
      ],
      hi: [
        'नवग्रह शांति, रुद्राभिषेक, महामृत्युंजय और गृह प्रवेश सहित 21 वैदिक यज्ञ एवं पूजा घर, मंदिर या ऑनलाइन बुक किए जा सकते हैं।',
        'यज्ञ पेज पर 6-चरणीय विधि और 14-दिन का शुभ तिथि कैलेंडर देखकर तुरंत बुकिंग करें।',
      ],
      hinglish: [
        'Yagya page par 21 Vedic pujas (Navgraha Shanti, Rudrabhishek, Griha Pravesh, Mahamrityunjaya) home, temple ya online book karein.',
        '14-day auspicious date picker ke saath apni booking save karein — final muhurat Swami Ji confirm karte hain.',
      ],
    },
    {
      id: 'contact',
      re: /call|phone|whatsapp|talk|swami|guruji|contact|consult|कॉल|फ़ोन|बात|स्वामी|संपर्क/,
      route: '/talk',
      en: [
        'You can reach Swami Naman Maharaj Ji Jyotish directly via Call or WhatsApp from the Talk to Astrologer page.',
        'Open Talk to Astrologer to submit your question as a consultation lead or start a WhatsApp chat right away.',
      ],
      hi: [
        'स्वामी नमन महाराज जी ज्योतिष से सीधे कॉल या WhatsApp पर संपर्क करने के लिए "स्वामी जी से बात करें" पेज खोलें।',
        'आप परामर्श फ़ॉर्म भरकर अपना प्रश्न भेज सकते हैं या सीधे WhatsApp चैट शुरू कर सकते हैं।',
      ],
      hinglish: [
        'Swami Naman Maharaj Ji Jyotish se seedhe Call ya WhatsApp par baat karne ke liye Talk to Astrologer page kholein.',
        'Aap wahan consultation booking form bhi bhar sakte hain ya direct chat start kar sakte hain.',
      ],
    },
  ];

  for (const t of topics) {
    if (t.re.test(m)) {
      return {
        reply: pickNonRepeating(`${sessionKey}:${t.id}:${lang}`, t[lang]),
        route: t.route,
        suggestions:
          lang === 'hi'
            ? ['आज का पंचांग देखें', 'यज्ञ बुक करें', 'स्वामी जी से बात करें']
            : lang === 'hinglish'
              ? ['Aaj ka Panchang', 'Yagya book karein', 'Swami Ji se baat']
              : ['Check today Panchang', 'Book a Yagya', 'Talk to Swami Ji'],
      };
    }
  }

  const general = {
    en: [
      'Namaste! I can guide you to Janam Kundali, Panchang, 36-Guna Kundali Milan, Horoscope, Numerology, Vastu, Certified Remedies, or Yagya booking. Which would you like to explore?',
      'Pranam! Ask me about today’s Rahu Kaal, your Rashi forecast, gemstones, Rudraksha, or how to consult Swami Naman Maharaj Ji Jyotish.',
    ],
    hi: [
      'नमस्ते! मैं आपको जन्म कुंडली, पंचांग, 36 गुण मिलान, राशिफल, अंक ज्योतिष, वास्तु, प्रमाणित उपाय या यज्ञ बुकिंग में सहायता कर सकता हूँ। आप क्या जानना चाहते हैं?',
      'प्रणाम! आज के राहु काल, राशिफल, रत्न, रुद्राक्ष या स्वामी नमन महाराज जी से परामर्श के बारे में पूछें।',
    ],
    hinglish: [
      'Namaste! Main aapki Janam Kundali, Panchang, 36-Guna Milan, Rashifal, Numerology, Vastu, Remedies aur Yagya booking mein madad kar sakta hoon. Kya dekhna chahenge?',
      'Pranam! Aaj ka Rahu Kaal, gemstone guidance, Rudraksha ya Swami Ji consultation ke baare mein poochhein.',
    ],
  }[lang];

  return {
    reply: pickNonRepeating(`${sessionKey}:general:${lang}`, general),
    suggestions:
      lang === 'hi'
        ? ['आज का राहु काल', 'रत्न एवं रुद्राक्ष', 'कुंडली मिलान']
        : lang === 'hinglish'
          ? ['Aaj ka Rahu Kaal', 'Gemstone advice', 'Kundali Milan']
          : ['Today Rahu Kaal', 'Gemstone remedies', 'Kundali Milan'],
  };
}

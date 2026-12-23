import * as Astronomy from 'astronomy-engine';

export const RASHIS = [
  { index: 0, slug: 'mesh', en: 'Aries', hi: 'मेष', lord: 'Mars', symbol: '♈' },
  { index: 1, slug: 'vrishabh', en: 'Taurus', hi: 'वृषभ', lord: 'Venus', symbol: '♉' },
  { index: 2, slug: 'mithun', en: 'Gemini', hi: 'मिथुन', lord: 'Mercury', symbol: '♊' },
  { index: 3, slug: 'kark', en: 'Cancer', hi: 'कर्क', lord: 'Moon', symbol: '♋' },
  { index: 4, slug: 'singh', en: 'Leo', hi: 'सिंह', lord: 'Sun', symbol: '♌' },
  { index: 5, slug: 'kanya', en: 'Virgo', hi: 'कन्या', lord: 'Mercury', symbol: '♍' },
  { index: 6, slug: 'tula', en: 'Libra', hi: 'तुला', lord: 'Venus', symbol: '♎' },
  { index: 7, slug: 'vrishchik', en: 'Scorpio', hi: 'वृश्चिक', lord: 'Mars', symbol: '♏' },
  { index: 8, slug: 'dhanu', en: 'Sagittarius', hi: 'धनु', lord: 'Jupiter', symbol: '♐' },
  { index: 9, slug: 'makar', en: 'Capricorn', hi: 'मकर', lord: 'Saturn', symbol: '♑' },
  { index: 10, slug: 'kumbh', en: 'Aquarius', hi: 'कुंभ', lord: 'Saturn', symbol: '♒' },
  { index: 11, slug: 'meen', en: 'Pisces', hi: 'मीन', lord: 'Jupiter', symbol: '♓' },
] as const;

export const NAKSHATRAS = [
  { name: 'Ashwini', hi: 'अश्विनी', lord: 'Ketu', gana: 'Deva', nadi: 'Adi', yoni: 'Horse' },
  { name: 'Bharani', hi: 'भरणी', lord: 'Venus', gana: 'Manushya', nadi: 'Madhya', yoni: 'Elephant' },
  { name: 'Krittika', hi: 'कृत्तिका', lord: 'Sun', gana: 'Rakshasa', nadi: 'Antya', yoni: 'Sheep' },
  { name: 'Rohini', hi: 'रोहिणी', lord: 'Moon', gana: 'Manushya', nadi: 'Antya', yoni: 'Serpent' },
  { name: 'Mrigashira', hi: 'मृगशिरा', lord: 'Mars', gana: 'Deva', nadi: 'Madhya', yoni: 'Serpent' },
  { name: 'Ardra', hi: 'आर्द्रा', lord: 'Rahu', gana: 'Manushya', nadi: 'Adi', yoni: 'Dog' },
  { name: 'Punarvasu', hi: 'पुनर्वसु', lord: 'Jupiter', gana: 'Deva', nadi: 'Adi', yoni: 'Cat' },
  { name: 'Pushya', hi: 'पुष्य', lord: 'Saturn', gana: 'Deva', nadi: 'Madhya', yoni: 'Sheep' },
  { name: 'Ashlesha', hi: 'आश्लेषा', lord: 'Mercury', gana: 'Rakshasa', nadi: 'Antya', yoni: 'Cat' },
  { name: 'Magha', hi: 'मघा', lord: 'Ketu', gana: 'Rakshasa', nadi: 'Antya', yoni: 'Rat' },
  { name: 'Purva Phalguni', hi: 'पूर्वा फाल्गुनी', lord: 'Venus', gana: 'Manushya', nadi: 'Madhya', yoni: 'Rat' },
  { name: 'Uttara Phalguni', hi: 'उत्तरा फाल्गुनी', lord: 'Sun', gana: 'Manushya', nadi: 'Adi', yoni: 'Cow' },
  { name: 'Hasta', hi: 'हस्त', lord: 'Moon', gana: 'Deva', nadi: 'Adi', yoni: 'Buffalo' },
  { name: 'Chitra', hi: 'चित्रा', lord: 'Mars', gana: 'Rakshasa', nadi: 'Madhya', yoni: 'Tiger' },
  { name: 'Swati', hi: 'स्वाति', lord: 'Rahu', gana: 'Deva', nadi: 'Antya', yoni: 'Buffalo' },
  { name: 'Vishakha', hi: 'विशाखा', lord: 'Jupiter', gana: 'Rakshasa', nadi: 'Antya', yoni: 'Tiger' },
  { name: 'Anuradha', hi: 'अनुराधा', lord: 'Saturn', gana: 'Deva', nadi: 'Madhya', yoni: 'Deer' },
  { name: 'Jyeshtha', hi: 'ज्येष्ठा', lord: 'Mercury', gana: 'Rakshasa', nadi: 'Adi', yoni: 'Deer' },
  { name: 'Mula', hi: 'मूल', lord: 'Ketu', gana: 'Rakshasa', nadi: 'Adi', yoni: 'Dog' },
  { name: 'Purva Ashadha', hi: 'पूर्वाषाढ़ा', lord: 'Venus', gana: 'Manushya', nadi: 'Madhya', yoni: 'Monkey' },
  { name: 'Uttara Ashadha', hi: 'उत्तराषाढ़ा', lord: 'Sun', gana: 'Manushya', nadi: 'Antya', yoni: 'Mongoose' },
  { name: 'Shravana', hi: 'श्रवण', lord: 'Moon', gana: 'Deva', nadi: 'Antya', yoni: 'Monkey' },
  { name: 'Dhanishta', hi: 'धनिष्ठा', lord: 'Mars', gana: 'Rakshasa', nadi: 'Madhya', yoni: 'Lion' },
  { name: 'Shatabhisha', hi: 'शतभिषा', lord: 'Rahu', gana: 'Rakshasa', nadi: 'Adi', yoni: 'Horse' },
  { name: 'Purva Bhadrapada', hi: 'पूर्व भाद्रपद', lord: 'Jupiter', gana: 'Manushya', nadi: 'Adi', yoni: 'Lion' },
  { name: 'Uttara Bhadrapada', hi: 'उत्तर भाद्रपद', lord: 'Saturn', gana: 'Manushya', nadi: 'Madhya', yoni: 'Cow' },
  { name: 'Revati', hi: 'रेवती', lord: 'Mercury', gana: 'Deva', nadi: 'Antya', yoni: 'Elephant' },
] as const;

const TITHIS = [
  'Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami',
  'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami',
  'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi', 'Purnima',
  'Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami',
  'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami',
  'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi', 'Amavasya',
];

const YOGAS = [
  'Vishkambha', 'Priti', 'Ayushman', 'Saubhagya', 'Shobhana', 'Atiganda', 'Sukarma', 'Dhriti', 'Shula',
  'Ganda', 'Vriddhi', 'Dhruva', 'Vyaghata', 'Harshana', 'Vajra', 'Siddhi', 'Vyatipata', 'Variyan',
  'Parigha', 'Shiva', 'Siddha', 'Sadhya', 'Shubha', 'Shukla', 'Brahma', 'Indra', 'Vaidhriti',
];

const KARANAS_CYCLE = ['Bava', 'Balava', 'Kaulava', 'Taitila', 'Garija', 'Vanija', 'Vishti (Bhadra)'];
const VARAS = [
  { en: 'Sunday (Ravivar)', hi: 'रविवार', lord: 'Sun' },
  { en: 'Monday (Somvar)', hi: 'सोमवार', lord: 'Moon' },
  { en: 'Tuesday (Mangalvar)', hi: 'मंगलवार', lord: 'Mars' },
  { en: 'Wednesday (Budhvar)', hi: 'बुधवार', lord: 'Mercury' },
  { en: 'Thursday (Guruvar)', hi: 'गुरुवार', lord: 'Jupiter' },
  { en: 'Friday (Shukravar)', hi: 'शुक्रवार', lord: 'Venus' },
  { en: 'Saturday (Shanivar)', hi: 'शनिवार', lord: 'Saturn' },
];

const DASHA_YEARS: Record<string, number> = {
  Ketu: 7, Venus: 20, Sun: 6, Moon: 10, Mars: 7, Rahu: 18, Jupiter: 16, Saturn: 19, Mercury: 17,
};
const DASHA_ORDER = ['Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury'];

const PLANET_HI: Record<string, string> = {
  Sun: 'सूर्य', Moon: 'चंद्र', Mars: 'मंगल', Mercury: 'बुध',
  Jupiter: 'गुरु', Venus: 'शुक्र', Saturn: 'शनि', Rahu: 'राहु', Ketu: 'केतु', Ascendant: 'लग्न',
};

const EXALT_RASHI: Record<string, number> = {
  Sun: 0, Moon: 1, Mars: 9, Mercury: 5, Jupiter: 3, Venus: 11, Saturn: 6, Rahu: 1, Ketu: 7,
};
const DEBIL_RASHI: Record<string, number> = {
  Sun: 6, Moon: 7, Mars: 3, Mercury: 11, Jupiter: 9, Venus: 5, Saturn: 0, Rahu: 7, Ketu: 1,
};
const COMBUST_DEG: Record<string, number> = {
  Moon: 12, Mars: 17, Mercury: 14, Jupiter: 11, Venus: 10, Saturn: 15,
};

export function norm360(deg: number): number {
  let d = deg % 360;
  if (d < 0) d += 360;
  return d;
}

/**
 * Lahiri (Chitrapaksha) Ayanamsa in degrees.
 * At J2000.0 (JD 2451545.0): 23.85709233 deg (~23°51'25.5")
 */
export function getLahiriAyanamsa(date: Date): number {
  const jd = date.getTime() / 86400000 + 2440587.5;
  const T = (jd - 2451545.0) / 36525.0;
  return norm360(23.85709233 + 1.39697128 * T + 0.00030888 * T * T);
}

/**
 * Mean Lunar Node (Rahu) tropical longitude in degrees (Meeus Ch. 47)
 */
function getMeanRahuTropical(date: Date): number {
  const jd = date.getTime() / 86400000 + 2440587.5;
  const T = (jd - 2451545.0) / 36525.0;
  return norm360(125.04452 - 1934.136261 * T + 0.0020708 * T * T + (T * T * T) / 450000);
}

function getTropicalLongitude(body: Astronomy.Body, time: Astronomy.AstroTime): number {
  if (body === Astronomy.Body.Sun) {
    return norm360(Astronomy.SunPosition(time).elon);
  }
  if (body === Astronomy.Body.Moon) {
    return norm360(Astronomy.EclipticGeoMoon(time).lon);
  }
  const vec = Astronomy.GeoVector(body, time, true);
  return norm360(Astronomy.Ecliptic(vec).elon);
}

function getSiderealAscendant(date: Date, lat: number, lon: number, ayanamsa: number): number {
  const gmstHours = Astronomy.SiderealTime(Astronomy.MakeTime(date));
  const lstDeg = norm360(gmstHours * 15 + lon);
  const lstRad = (lstDeg * Math.PI) / 180;
  const latRad = (lat * Math.PI) / 180;
  const jd = date.getTime() / 86400000 + 2440587.5;
  const T = (jd - 2451545.0) / 36525.0;
  const epsDeg = 23.4392911 - 0.01300417 * T;
  const epsRad = (epsDeg * Math.PI) / 180;

  const y = -Math.cos(lstRad);
  const x = Math.sin(lstRad) * Math.cos(epsRad) + Math.tan(latRad) * Math.sin(epsRad);
  const tropAsc = norm360((Math.atan2(y, x) * 180) / Math.PI);
  return norm360(tropAsc - ayanamsa);
}

function rashiInfo(siderealLon: number) {
  const idx = Math.floor(norm360(siderealLon) / 30);
  const degInRashi = norm360(siderealLon) - idx * 30;
  return { rashi: RASHIS[idx], rashiIndex: idx, degInRashi: Number(degInRashi.toFixed(2)) };
}

function nakshatraInfo(siderealLon: number) {
  const span = 360 / 27;
  const l = norm360(siderealLon);
  const idx = Math.floor(l / span);
  const within = l - idx * span;
  const pada = Math.floor(within / (span / 4)) + 1;
  return { nakshatra: NAKSHATRAS[idx], index: idx, pada, fractionPassed: within / span };
}

export interface BirthInput {
  name?: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM (24h local)
  timezoneOffsetMinutes?: number; // e.g. +330 for IST
  lat: number;
  lon: number;
  city?: string;
}

export function parseBirthDateUTC(date: string, time: string, tzOffsetMinutes = 330): Date {
  const [y, m, d] = date.split('-').map(Number);
  const [hh, mm] = (time || '12:00').split(':').map(Number);
  const utcMs = Date.UTC(y, (m || 1) - 1, d || 1, hh || 0, mm || 0, 0) - tzOffsetMinutes * 60000;
  return new Date(utcMs);
}

export interface PlanetPosition {
  name: string;
  nameHi: string;
  longitude: number;
  rashi: string;
  rashiHi: string;
  rashiIndex: number;
  rashiLord: string;
  degreeInRashi: number;
  nakshatra: string;
  nakshatraHi: string;
  nakshatraIndex: number;
  nakshatraLord: string;
  pada: number;
  house: number;
  retrograde: boolean;
  dignity: 'Exalted' | 'Debilitated' | 'Own Sign' | 'Neutral';
  combust: boolean;
}

export interface DashaPeriod {
  lord: string;
  lordHi: string;
  start: string;
  end: string;
  isCurrent: boolean;
  antardashas: Array<{ lord: string; lordHi: string; start: string; end: string; isCurrent: boolean }>;
}

export interface KundaliResult {
  input: BirthInput;
  utcIso: string;
  ayanamsa: number;
  lagna: PlanetPosition;
  planets: PlanetPosition[];
  moonRashiIndex: number;
  moonNakshatraIndex: number;
  manglik: {
    isManglik: boolean;
    fromLagna: boolean;
    fromMoon: boolean;
    marsHouseLagna: number;
    marsHouseMoon: number;
    severity: 'None' | 'Mild' | 'Strong';
  };
  dashas: DashaPeriod[];
  currentMahadasha: string;
  currentAntardasha: string;
  yogas: Array<{ name: string; nameHi: string; description: string }>;
}

function addYears(date: Date, years: number): Date {
  return new Date(date.getTime() + years * 365.2425 * 86400000);
}

export function calculateKundali(input: BirthInput): KundaliResult {
  const tz = input.timezoneOffsetMinutes ?? 330;
  const utc = parseBirthDateUTC(input.date, input.time, tz);
  const utcPlus = new Date(utc.getTime() + 3600000);
  const time = Astronomy.MakeTime(utc);
  const timePlus = Astronomy.MakeTime(utcPlus);
  const ayan = getLahiriAyanamsa(utc);
  const ayanPlus = getLahiriAyanamsa(utcPlus);

  const lagnaLon = getSiderealAscendant(utc, input.lat, input.lon, ayan);
  const lagnaR = rashiInfo(lagnaLon);
  const lagnaN = nakshatraInfo(lagnaLon);

  const lagna: PlanetPosition = {
    name: 'Ascendant',
    nameHi: 'लग्न',
    longitude: Number(lagnaLon.toFixed(4)),
    rashi: lagnaR.rashi.en,
    rashiHi: lagnaR.rashi.hi,
    rashiIndex: lagnaR.rashiIndex,
    rashiLord: lagnaR.rashi.lord,
    degreeInRashi: lagnaR.degInRashi,
    nakshatra: lagnaN.nakshatra.name,
    nakshatraHi: lagnaN.nakshatra.hi,
    nakshatraIndex: lagnaN.index,
    nakshatraLord: lagnaN.nakshatra.lord,
    pada: lagnaN.pada,
    house: 1,
    retrograde: false,
    dignity: 'Neutral',
    combust: false,
  };

  const bodies: Array<[string, Astronomy.Body]> = [
    ['Sun', Astronomy.Body.Sun],
    ['Moon', Astronomy.Body.Moon],
    ['Mars', Astronomy.Body.Mars],
    ['Mercury', Astronomy.Body.Mercury],
    ['Jupiter', Astronomy.Body.Jupiter],
    ['Venus', Astronomy.Body.Venus],
    ['Saturn', Astronomy.Body.Saturn],
  ];

  const sunLon = norm360(getTropicalLongitude(Astronomy.Body.Sun, time) - ayan);

  const planets: PlanetPosition[] = bodies.map(([name, body]) => {
    const lon = norm360(getTropicalLongitude(body, time) - ayan);
    const lonPlus = norm360(getTropicalLongitude(body, timePlus) - ayanPlus);
    let diff = lonPlus - lon;
    if (diff > 180) diff -= 360;
    if (diff < -180) diff += 360;
    const retrograde = name !== 'Sun' && name !== 'Moon' && diff < 0;
    const r = rashiInfo(lon);
    const n = nakshatraInfo(lon);
    const house = ((r.rashiIndex - lagnaR.rashiIndex + 12) % 12) + 1;

    let dignity: PlanetPosition['dignity'] = 'Neutral';
    if (EXALT_RASHI[name] === r.rashiIndex) dignity = 'Exalted';
    else if (DEBIL_RASHI[name] === r.rashiIndex) dignity = 'Debilitated';
    else if (r.rashi.lord === name) dignity = 'Own Sign';

    let combust = false;
    if (COMBUST_DEG[name]) {
      let sep = Math.abs(lon - sunLon);
      if (sep > 180) sep = 360 - sep;
      combust = sep <= COMBUST_DEG[name];
    }

    return {
      name,
      nameHi: PLANET_HI[name],
      longitude: Number(lon.toFixed(4)),
      rashi: r.rashi.en,
      rashiHi: r.rashi.hi,
      rashiIndex: r.rashiIndex,
      rashiLord: r.rashi.lord,
      degreeInRashi: r.degInRashi,
      nakshatra: n.nakshatra.name,
      nakshatraHi: n.nakshatra.hi,
      nakshatraIndex: n.index,
      nakshatraLord: n.nakshatra.lord,
      pada: n.pada,
      house,
      retrograde,
      dignity,
      combust,
    };
  });

  // Mean Rahu & Ketu
  const rahuLon = norm360(getMeanRahuTropical(utc) - ayan);
  const ketuLon = norm360(rahuLon + 180);
  for (const [nodeName, nodeLon] of [['Rahu', rahuLon], ['Ketu', ketuLon]] as const) {
    const r = rashiInfo(nodeLon);
    const n = nakshatraInfo(nodeLon);
    const house = ((r.rashiIndex - lagnaR.rashiIndex + 12) % 12) + 1;
    let dignity: PlanetPosition['dignity'] = 'Neutral';
    if (EXALT_RASHI[nodeName] === r.rashiIndex) dignity = 'Exalted';
    else if (DEBIL_RASHI[nodeName] === r.rashiIndex) dignity = 'Debilitated';
    planets.push({
      name: nodeName,
      nameHi: PLANET_HI[nodeName],
      longitude: Number(nodeLon.toFixed(4)),
      rashi: r.rashi.en,
      rashiHi: r.rashi.hi,
      rashiIndex: r.rashiIndex,
      rashiLord: r.rashi.lord,
      degreeInRashi: r.degInRashi,
      nakshatra: n.nakshatra.name,
      nakshatraHi: n.nakshatra.hi,
      nakshatraIndex: n.index,
      nakshatraLord: n.nakshatra.lord,
      pada: n.pada,
      house,
      retrograde: true,
      dignity,
      combust: false,
    });
  }

  const moon = planets.find((p) => p.name === 'Moon')!;
  const mars = planets.find((p) => p.name === 'Mars')!;
  const marsHouseLagna = mars.house;
  const marsHouseMoon = ((mars.rashiIndex - moon.rashiIndex + 12) % 12) + 1;
  const manglikHouses = [1, 2, 4, 7, 8, 12];
  const fromLagna = manglikHouses.includes(marsHouseLagna);
  const fromMoon = manglikHouses.includes(marsHouseMoon);
  const isManglik = fromLagna || fromMoon;
  const severity = fromLagna && fromMoon ? 'Strong' : isManglik ? 'Mild' : 'None';

  // Vimshottari Dasha
  const moonNak = nakshatraInfo(moon.longitude);
  const startLord = moonNak.nakshatra.lord;
  const startIdx = DASHA_ORDER.indexOf(startLord);
  const balanceFrac = 1 - moonNak.fractionPassed;
  const nowMs = Date.now();
  const dashas: DashaPeriod[] = [];
  let cursor = utc;
  let currentMahadasha: string = startLord;
  let currentAntardasha: string = startLord;

  for (let i = 0; i < 9; i++) {
    const lord = DASHA_ORDER[(startIdx + i) % 9];
    const totalYrs = DASHA_YEARS[lord];
    const spanYrs = i === 0 ? totalYrs * balanceFrac : totalYrs;
    const end = addYears(cursor, spanYrs);
    const isCurrent = nowMs >= cursor.getTime() && nowMs < end.getTime();
    if (isCurrent) currentMahadasha = lord;

    // Antardashas
    const antardashas: DashaPeriod['antardashas'] = [];
    const mdStart = i === 0 ? addYears(end, -totalYrs) : cursor;
    let aCursor = mdStart;
    const mdIdx = DASHA_ORDER.indexOf(lord);
    for (let j = 0; j < 9; j++) {
      const aLord = DASHA_ORDER[(mdIdx + j) % 9];
      const aYrs = (totalYrs * DASHA_YEARS[aLord]) / 120;
      const aEnd = addYears(aCursor, aYrs);
      if (aEnd.getTime() > cursor.getTime()) {
        const effStart = aCursor.getTime() < cursor.getTime() ? cursor : aCursor;
        const aCurrent = nowMs >= effStart.getTime() && nowMs < aEnd.getTime();
        if (aCurrent && isCurrent) currentAntardasha = aLord;
        antardashas.push({
          lord: aLord,
          lordHi: PLANET_HI[aLord],
          start: effStart.toISOString().slice(0, 10),
          end: aEnd.toISOString().slice(0, 10),
          isCurrent: aCurrent,
        });
      }
      aCursor = aEnd;
    }

    dashas.push({
      lord,
      lordHi: PLANET_HI[lord],
      start: cursor.toISOString().slice(0, 10),
      end: end.toISOString().slice(0, 10),
      isCurrent,
      antardashas,
    });
    cursor = end;
  }

  // Classical Yogas detection
  const yogas: KundaliResult['yogas'] = [];
  const jup = planets.find((p) => p.name === 'Jupiter')!;
  const merc = planets.find((p) => p.name === 'Mercury')!;
  const sun = planets.find((p) => p.name === 'Sun')!;
  const ven = planets.find((p) => p.name === 'Venus')!;

  const jupFromMoon = ((jup.rashiIndex - moon.rashiIndex + 12) % 12) + 1;
  if ([1, 4, 7, 10].includes(jupFromMoon)) {
    yogas.push({ name: 'Gajakesari Yoga', nameHi: 'गजकेसरी योग', description: 'Jupiter in a kendra from the Moon, traditionally associated with thoughtful wisdom and respected conduct.' });
  }
  if (sun.rashiIndex === merc.rashiIndex) {
    yogas.push({ name: 'Budhaditya Yoga', nameHi: 'बुधादित्य योग', description: 'Sun and Mercury conjunct in the same sign, supporting analytical clarity and articulation.' });
  }
  if ([1, 4, 7, 10].includes(jup.house) && (jup.dignity === 'Exalted' || jup.dignity === 'Own Sign')) {
    yogas.push({ name: 'Hamsa Mahapurusha Yoga', nameHi: 'हंस महापुरुष योग', description: 'Jupiter dignified in a Kendra house, classically linked to learning and dharmic values.' });
  }
  if ([1, 4, 7, 10].includes(ven.house) && (ven.dignity === 'Exalted' || ven.dignity === 'Own Sign')) {
    yogas.push({ name: 'Malavya Mahapurusha Yoga', nameHi: 'मालव्य महापुरुष योग', description: 'Venus dignified in a Kendra house, traditionally linked with grace and creative appreciation.' });
  }
  if (moon.rashiIndex === mars.rashiIndex) {
    yogas.push({ name: 'Chandra-Mangal Yoga', nameHi: 'चंद्र-मंगल योग', description: 'Moon and Mars conjoined, signifying energetic initiative and purposeful drive.' });
  }
  if (yogas.length === 0) {
    yogas.push({ name: 'Dharma-Karma Awareness', nameHi: 'धर्म-कर्म संतुलन', description: 'Your chart reflects balanced planetary placement calling for steady self-effort and mindful timing.' });
  }

  return {
    input,
    utcIso: utc.toISOString(),
    ayanamsa: Number(ayan.toFixed(4)),
    lagna,
    planets,
    moonRashiIndex: moon.rashiIndex,
    moonNakshatraIndex: moon.nakshatraIndex,
    manglik: { isManglik, fromLagna, fromMoon, marsHouseLagna, marsHouseMoon, severity },
    dashas,
    currentMahadasha,
    currentAntardasha,
    yogas,
  };
}

function formatLocalTime(date: Date | null, tzOffsetMinutes = 330): string {
  if (!date) return '—';
  const local = new Date(date.getTime() + tzOffsetMinutes * 60000);
  const hh = String(local.getUTCHours()).padStart(2, '0');
  const mm = String(local.getUTCMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

export interface PanchangResult {
  date: string;
  city: string;
  lat: number;
  lon: number;
  timezoneOffsetMinutes: number;
  vara: { en: string; hi: string; lord: string };
  tithi: { index: number; name: string; paksha: string; progressPct: number };
  nakshatra: { index: number; name: string; hi: string; pada: number; lord: string };
  yoga: { index: number; name: string };
  karana: { name: string };
  sunRashi: { en: string; hi: string; index: number };
  moonRashi: { en: string; hi: string; index: number };
  sunrise: string;
  sunset: string;
  moonrise: string;
  rahuKaal: { start: string; end: string; startMin: number; endMin: number };
  gulikaKaal: { start: string; end: string };
  yamaganda: { start: string; end: string };
  abhijitMuhurta: { start: string; end: string };
  ayanamsa: number;
  quality: 'good' | 'average' | 'avoid';
}

export function calculatePanchang(dateStr: string, lat = 28.6139, lon = 77.209, tzOffsetMinutes = 330, city = 'New Delhi'): PanchangResult {
  const obs = new Astronomy.Observer(lat, lon, 0);
  const localNoonUtc = parseBirthDateUTC(dateStr, '12:00', tzOffsetMinutes);
  const localStartUtc = parseBirthDateUTC(dateStr, '00:05', tzOffsetMinutes);

  const sunriseEvt = Astronomy.SearchRiseSet(Astronomy.Body.Sun, obs, 1, Astronomy.MakeTime(localStartUtc), 1.5);
  const sunsetEvt = Astronomy.SearchRiseSet(Astronomy.Body.Sun, obs, -1, sunriseEvt ?? Astronomy.MakeTime(localStartUtc), 1.5);
  const moonriseEvt = Astronomy.SearchRiseSet(Astronomy.Body.Moon, obs, 1, Astronomy.MakeTime(localStartUtc), 1.5);

  const sampleDate = sunriseEvt ? sunriseEvt.date : localNoonUtc;
  const sampleTime = Astronomy.MakeTime(sampleDate);
  const ayan = getLahiriAyanamsa(sampleDate);

  const sunLon = norm360(getTropicalLongitude(Astronomy.Body.Sun, sampleTime) - ayan);
  const moonLon = norm360(getTropicalLongitude(Astronomy.Body.Moon, sampleTime) - ayan);
  const diff = norm360(moonLon - sunLon);

  const tithiIndex = Math.floor(diff / 12); // 0..29
  const paksha = tithiIndex < 15 ? 'Shukla Paksha' : 'Krishna Paksha';
  const tithiProgressPct = Math.round(((diff % 12) / 12) * 100);

  const nak = nakshatraInfo(moonLon);
  const yogaIdx = Math.floor(norm360(sunLon + moonLon) / (360 / 27));
  const halfTithi = Math.floor(diff / 6); // 0..59
  let karanaName = 'Kimstughna';
  if (halfTithi === 0) karanaName = 'Kimstughna';
  else if (halfTithi >= 57) karanaName = ['Shakuni', 'Chatushpada', 'Naga'][halfTithi - 57] || 'Naga';
  else karanaName = KARANAS_CYCLE[(halfTithi - 1) % 7];

  const [yy, mm, dd] = dateStr.split('-').map(Number);
  const dow = new Date(Date.UTC(yy, mm - 1, dd)).getUTCDay();
  const vara = VARAS[dow];

  const srDate = sunriseEvt?.date ?? parseBirthDateUTC(dateStr, '06:00', tzOffsetMinutes);
  const ssDate = sunsetEvt?.date ?? parseBirthDateUTC(dateStr, '18:00', tzOffsetMinutes);
  const dayLenMs = Math.max(ssDate.getTime() - srDate.getTime(), 8 * 3600000);
  const partMs = dayLenMs / 8;

  // Octant indices (1-based) by weekday (Sun=0..Sat=6)
  const rahuOct = [8, 2, 7, 5, 6, 4, 3][dow];
  const yamaOct = [5, 4, 3, 2, 1, 7, 6][dow];
  const gulikaOct = [7, 6, 5, 4, 3, 2, 1][dow];

  const makeSlot = (oct: number) => {
    const s = new Date(srDate.getTime() + (oct - 1) * partMs);
    const e = new Date(srDate.getTime() + oct * partMs);
    const sLocal = new Date(s.getTime() + tzOffsetMinutes * 60000);
    const eLocal = new Date(e.getTime() + tzOffsetMinutes * 60000);
    return {
      start: formatLocalTime(s, tzOffsetMinutes),
      end: formatLocalTime(e, tzOffsetMinutes),
      startMin: sLocal.getUTCHours() * 60 + sLocal.getUTCMinutes(),
      endMin: eLocal.getUTCHours() * 60 + eLocal.getUTCMinutes(),
    };
  };

  const noonMs = srDate.getTime() + dayLenMs / 2;
  const abhijitHalf = (dayLenMs / 15) / 2;
  const rahu = makeSlot(rahuOct);
  const gulika = makeSlot(gulikaOct);
  const yama = makeSlot(yamaOct);

  // Simple traditional quality heuristic for 14-day yagya picker
  let quality: PanchangResult['quality'] = 'average';
  const goodTithis = [1, 2, 4, 6, 9, 10, 11, 12, 14]; // Dwitiya, Tritiya, Panchami, Saptami, Dashami, Ekadashi, Dwadashi, Trayodashi, Purnima
  const avoidTithis = [3, 7, 8, 13, 29]; // Chaturthi, Ashtami, Navami, Chaturdashi, Amavasya
  const goodNaks = [0, 3, 6, 7, 11, 12, 14, 16, 20, 21, 25, 26];
  if (goodTithis.includes(tithiIndex % 15) && goodNaks.includes(nak.index) && karanaName !== 'Vishti (Bhadra)') {
    quality = 'good';
  } else if (avoidTithis.includes(tithiIndex) || karanaName === 'Vishti (Bhadra)') {
    quality = 'avoid';
  }

  const sunR = rashiInfo(sunLon).rashi;
  const moonR = rashiInfo(moonLon).rashi;

  return {
    date: dateStr,
    city,
    lat,
    lon,
    timezoneOffsetMinutes: tzOffsetMinutes,
    vara,
    tithi: { index: tithiIndex + 1, name: TITHIS[tithiIndex], paksha, progressPct: tithiProgressPct },
    nakshatra: { index: nak.index + 1, name: nak.nakshatra.name, hi: nak.nakshatra.hi, pada: nak.pada, lord: nak.nakshatra.lord },
    yoga: { index: yogaIdx + 1, name: YOGAS[yogaIdx] },
    karana: { name: karanaName },
    sunRashi: { en: sunR.en, hi: sunR.hi, index: sunR.index },
    moonRashi: { en: moonR.en, hi: moonR.hi, index: moonR.index },
    sunrise: formatLocalTime(srDate, tzOffsetMinutes),
    sunset: formatLocalTime(ssDate, tzOffsetMinutes),
    moonrise: formatLocalTime(moonriseEvt?.date ?? null, tzOffsetMinutes),
    rahuKaal: rahu,
    gulikaKaal: { start: gulika.start, end: gulika.end },
    yamaganda: { start: yama.start, end: yama.end },
    abhijitMuhurta: {
      start: formatLocalTime(new Date(noonMs - abhijitHalf), tzOffsetMinutes),
      end: formatLocalTime(new Date(noonMs + abhijitHalf), tzOffsetMinutes),
    },
    ayanamsa: Number(ayan.toFixed(4)),
    quality,
  };
}

export function get14DayMuhurat(startDateStr: string, lat = 28.6139, lon = 77.209, tz = 330, city = 'New Delhi') {
  const [y, m, d] = startDateStr.split('-').map(Number);
  const base = new Date(Date.UTC(y, m - 1, d));
  const out = [];
  for (let i = 0; i < 14; i++) {
    const dt = new Date(base.getTime() + i * 86400000);
    const ds = dt.toISOString().slice(0, 10);
    const p = calculatePanchang(ds, lat, lon, tz, city);
    out.push({
      date: ds,
      vara: p.vara.en,
      tithi: `${p.tithi.paksha.split(' ')[0]} ${p.tithi.name}`,
      nakshatra: p.nakshatra.name,
      quality: p.quality,
      abhijit: `${p.abhijitMuhurta.start}–${p.abhijitMuhurta.end}`,
    });
  }
  return out;
}

// ==========================================
// Ashtakoota 36 Guna Kundali Milan
// ==========================================
const VARNA_BY_RASHI = [2, 3, 4, 1, 2, 3, 4, 1, 2, 3, 4, 1]; // 1=Brahmin(highest), 2=Kshatriya, 3=Vaishya, 4=Shudra
const VASHYA_GROUPS = [
  'Chatushpada', 'Chatushpada', 'Manava', 'Jalachara', 'Vanchara',
  'Manava', 'Manava', 'Keeta', 'Manava', 'Jalachara', 'Manava', 'Jalachara',
];
const PLANET_FRIENDS: Record<string, string[]> = {
  Sun: ['Moon', 'Mars', 'Jupiter'],
  Moon: ['Sun', 'Mercury'],
  Mars: ['Sun', 'Moon', 'Jupiter'],
  Mercury: ['Sun', 'Venus'],
  Jupiter: ['Sun', 'Moon', 'Mars'],
  Venus: ['Mercury', 'Saturn'],
  Saturn: ['Mercury', 'Venus'],
};
const PLANET_ENEMIES: Record<string, string[]> = {
  Sun: ['Venus', 'Saturn'],
  Moon: [],
  Mars: ['Mercury'],
  Mercury: ['Moon'],
  Jupiter: ['Mercury', 'Venus'],
  Venus: ['Sun', 'Moon'],
  Saturn: ['Sun', 'Moon', 'Mars'],
};

function friendshipScore(a: string, b: string): number {
  if (a === b) return 5;
  const abF = PLANET_FRIENDS[a]?.includes(b);
  const baF = PLANET_FRIENDS[b]?.includes(a);
  const abE = PLANET_ENEMIES[a]?.includes(b);
  const baE = PLANET_ENEMIES[b]?.includes(a);
  if (abF && baF) return 5;
  if ((abF && !baE) || (baF && !abE)) return 4;
  if (!abE && !baE && !abF && !baF) return 3;
  if ((abF && baE) || (baF && abE)) return 1;
  if (abE && baE) return 0;
  return 0.5;
}

export function calculateKundaliMilan(boyInput: BirthInput, girlInput: BirthInput) {
  const boy = calculateKundali(boyInput);
  const girl = calculateKundali(girlInput);

  const bR = boy.moonRashiIndex;
  const gR = girl.moonRashiIndex;
  const bN = boy.moonNakshatraIndex;
  const gN = girl.moonNakshatraIndex;
  const bNak = NAKSHATRAS[bN];
  const gNak = NAKSHATRAS[gN];

  // 1. Varna (max 1)
  const varnaPts = VARNA_BY_RASHI[bR] <= VARNA_BY_RASHI[gR] ? 1 : 0;

  // 2. Vashya (max 2)
  const bv = VASHYA_GROUPS[bR];
  const gv = VASHYA_GROUPS[gR];
  let vashyaPts = 1;
  if (bv === gv) vashyaPts = 2;
  else if ((bv === 'Manava' && gv === 'Chatushpada') || (gv === 'Manava' && bv === 'Chatushpada')) vashyaPts = 1;
  else if ((bv === 'Vanchara' && gv === 'Manava') || (gv === 'Vanchara' && bv === 'Manava')) vashyaPts = 0;
  else vashyaPts = 0.5;

  // 3. Tara (max 3)
  const bToG = ((gN - bN + 27) % 27) % 9;
  const gToB = ((bN - gN + 27) % 27) % 9;
  const inauspiciousTara = [2, 4, 6]; // Vipat, Pratyak, Naidhana (0-indexed: 3,5,7th)
  const t1 = inauspiciousTara.includes(bToG) ? 0 : 1.5;
  const t2 = inauspiciousTara.includes(gToB) ? 0 : 1.5;
  const taraPts = t1 + t2;

  // 4. Yoni (max 4)
  const yoniEnemies: Record<string, string> = {
    Horse: 'Buffalo', Buffalo: 'Horse', Elephant: 'Lion', Lion: 'Elephant',
    Sheep: 'Monkey', Monkey: 'Sheep', Serpent: 'Mongoose', Mongoose: 'Serpent',
    Dog: 'Deer', Deer: 'Dog', Cat: 'Rat', Rat: 'Cat', Cow: 'Tiger', Tiger: 'Cow',
  };
  let yoniPts = 2;
  if (bNak.yoni === gNak.yoni) yoniPts = 4;
  else if (yoniEnemies[bNak.yoni] === gNak.yoni) yoniPts = 0;
  else yoniPts = 2;

  // 5. Graha Maitri (max 5)
  const maitriPts = friendshipScore(RASHIS[bR].lord, RASHIS[gR].lord);

  // 6. Gana (max 6)
  let ganaPts = 0;
  if (bNak.gana === gNak.gana) ganaPts = 6;
  else if ((bNak.gana === 'Deva' && gNak.gana === 'Manushya') || (bNak.gana === 'Manushya' && gNak.gana === 'Deva')) ganaPts = 5;
  else if (bNak.gana === 'Deva' && gNak.gana === 'Rakshasa') ganaPts = 1;
  else if (bNak.gana === 'Rakshasa' && gNak.gana === 'Deva') ganaPts = 0;
  else ganaPts = 0;

  // 7. Bhakoot (max 7)
  const distBG = ((gR - bR + 12) % 12) + 1;
  const distGB = ((bR - gR + 12) % 12) + 1;
  const badBhakootPairs = new Set(['2-12', '12-2', '5-9', '9-5', '6-8', '8-6']);
  const bhakootDosha = badBhakootPairs.has(`${distBG}-${distGB}`);
  const bhakootPts = bhakootDosha ? 0 : 7;

  // 8. Nadi (max 8)
  const nadiDosha = bNak.nadi === gNak.nadi && bN !== gN;
  const nadiPts = bNak.nadi === gNak.nadi ? 0 : 8;

  const kootas = [
    { name: 'Varna', nameHi: 'वर्ण', boyValue: `${VARNA_BY_RASHI[bR]}`, girlValue: `${VARNA_BY_RASHI[gR]}`, score: varnaPts, max: 1, note: 'Work ethic & spiritual harmony' },
    { name: 'Vashya', nameHi: 'वश्य', boyValue: bv, girlValue: gv, score: vashyaPts, max: 2, note: 'Mutual regard & adaptability' },
    { name: 'Tara', nameHi: 'तारा', boyValue: bNak.name, girlValue: gNak.name, score: taraPts, max: 3, note: 'Well-being & destiny rhythm' },
    { name: 'Yoni', nameHi: 'योनि', boyValue: bNak.yoni, girlValue: gNak.yoni, score: yoniPts, max: 4, note: 'Nature & instinctual bond' },
    { name: 'Graha Maitri', nameHi: 'ग्रह मैत्री', boyValue: RASHIS[bR].lord, girlValue: RASHIS[gR].lord, score: maitriPts, max: 5, note: 'Mental friendship & rapport' },
    { name: 'Gana', nameHi: 'गण', boyValue: bNak.gana, girlValue: gNak.gana, score: ganaPts, max: 6, note: 'Temperament alignment' },
    { name: 'Bhakoot', nameHi: 'भकूट', boyValue: RASHIS[bR].en, girlValue: RASHIS[gR].en, score: bhakootPts, max: 7, note: 'Family flow & emotional growth' },
    { name: 'Nadi', nameHi: 'नाड़ी', boyValue: bNak.nadi, girlValue: gNak.nadi, score: nadiPts, max: 8, note: 'Constitutional & generational harmony' },
  ];

  const totalScore = Number(kootas.reduce((acc, k) => acc + k.score, 0).toFixed(1));
  let conclusion: 'Excellent' | 'Good' | 'Average' | 'Not recommended' = 'Not recommended';
  if (totalScore >= 28) conclusion = 'Excellent';
  else if (totalScore >= 21) conclusion = 'Good';
  else if (totalScore >= 18) conclusion = 'Average';

  return {
    boy,
    girl,
    kootas,
    totalScore,
    maxScore: 36,
    conclusion,
    warnings: {
      nadiDosha,
      bhakootDosha,
      manglikMismatch: boy.manglik.isManglik !== girl.manglik.isManglik,
      bothManglik: boy.manglik.isManglik && girl.manglik.isManglik,
    },
  };
}

// ==========================================
// Rule-Based Remedies Engine
// ==========================================
const PLANET_REMEDIES: Record<string, { stone: string; stoneSlug: string; rudraksha: string; metal: string; finger: string; day: string; mantra: string }> = {
  Sun: { stone: 'Ruby (Manik)', stoneSlug: 'ruby-manik', rudraksha: '1 or 12 Mukhi', metal: 'Gold / Copper', finger: 'Ring Finger', day: 'Sunday', mantra: 'Om Hram Hrim Hraum Sah Suryaya Namah' },
  Moon: { stone: 'Natural Pearl (Moti)', stoneSlug: 'natural-pearl-moti', rudraksha: '2 Mukhi', metal: 'Silver', finger: 'Little Finger', day: 'Monday', mantra: 'Om Shram Shrim Shraum Sah Chandraya Namah' },
  Mars: { stone: 'Red Coral (Moonga)', stoneSlug: 'red-coral-moonga', rudraksha: '3 Mukhi', metal: 'Copper / Gold', finger: 'Ring Finger', day: 'Tuesday', mantra: 'Om Kram Krim Kraum Sah Bhaumaya Namah' },
  Mercury: { stone: 'Emerald (Panna)', stoneSlug: 'natural-emerald-panna', rudraksha: '4 Mukhi', metal: 'Gold / Panchdhatu', finger: 'Little Finger', day: 'Wednesday', mantra: 'Om Bram Brim Braum Sah Budhaya Namah' },
  Jupiter: { stone: 'Yellow Sapphire (Pukhraj)', stoneSlug: 'yellow-sapphire-pukhraj', rudraksha: '5 Mukhi', metal: 'Gold / Panchdhatu', finger: 'Index Finger', day: 'Thursday', mantra: 'Om Gram Grim Graum Sah Gurave Namah' },
  Venus: { stone: 'White Opal', stoneSlug: 'white-opal', rudraksha: '6 Mukhi', metal: 'Silver / White Gold', finger: 'Middle or Ring Finger', day: 'Friday', mantra: 'Om Dram Drim Draum Sah Shukraya Namah' },
  Saturn: { stone: 'Blue Sapphire (Neelam)', stoneSlug: 'blue-sapphire-neelam', rudraksha: '7 Mukhi', metal: 'Silver / Panchdhatu', finger: 'Middle Finger', day: 'Saturday', mantra: 'Om Pram Prim Praum Sah Shanishcharaya Namah' },
  Rahu: { stone: 'Sulemani Hakik', stoneSlug: 'sulemani-hakik', rudraksha: '8 Mukhi', metal: 'Silver', finger: 'Middle Finger', day: 'Saturday', mantra: 'Om Bhram Bhrim Bhraum Sah Rahave Namah' },
  Ketu: { stone: 'Sulemani Hakik', stoneSlug: 'sulemani-hakik', rudraksha: '9 Mukhi', metal: 'Silver', finger: 'Little Finger', day: 'Thursday', mantra: 'Om Stram Strim Straum Sah Ketave Namah' },
};

export function calculateRemedies(input: BirthInput) {
  const kundali = calculateKundali(input);
  const lagnaLord = kundali.lagna.rashiLord;
  const moonLord = RASHIS[kundali.moonRashiIndex].lord;
  const dashaLord = kundali.currentMahadasha;

  const weakOrAfflicted = kundali.planets.filter((p) => p.dignity === 'Debilitated' || p.combust);
  const primaryRec = { role: 'Lagna Lord (Life Path)', planet: lagnaLord, ...PLANET_REMEDIES[lagnaLord] };
  const moonRec = { role: 'Moon Sign Lord (Mind)', planet: moonLord, ...PLANET_REMEDIES[moonLord] };
  const dashaRec = { role: 'Current Mahadasha Lord', planet: dashaLord, ...PLANET_REMEDIES[dashaLord] };

  const avoidLords = Array.from(new Set(
    kundali.planets
      .filter((p) => [6, 8, 12].includes(p.house) && p.name !== lagnaLord && p.name !== 'Rahu' && p.name !== 'Ketu')
      .map((p) => p.name)
  ));

  const recommendedYagyaSlugs = ['navgraha-shanti-yagya'];
  if (kundali.manglik.isManglik) recommendedYagyaSlugs.push('mangal-dosh-shanti-bhat');
  if (dashaLord === 'Saturn') recommendedYagyaSlugs.push('shani-shanti-havan');
  if (dashaLord === 'Rahu' || dashaLord === 'Ketu') recommendedYagyaSlugs.push('rahu-ketu-shanti-jaap');
  if (weakOrAfflicted.some((p) => p.name === 'Jupiter')) recommendedYagyaSlugs.push('brihaspati-graha-shanti');

  return {
    kundali,
    recommendations: [primaryRec, moonRec, dashaRec].filter((v, i, arr) => arr.findIndex((x) => x.planet === v.planet) === i),
    weakPlanets: weakOrAfflicted.map((p) => ({
      name: p.name,
      house: p.house,
      dignity: p.dignity,
      combust: p.combust,
      mantra: PLANET_REMEDIES[p.name]?.mantra || '',
    })),
    stonesToAvoid: avoidLords.map((lord) => ({ planet: lord, stone: PLANET_REMEDIES[lord]?.stone || lord })),
    recommendedYagyaSlugs: Array.from(new Set(recommendedYagyaSlugs)),
  };
}

// ==========================================
// Numerology & Business Numerology
// ==========================================
const CHALDEAN: Record<string, number> = {
  A: 1, I: 1, J: 1, Q: 1, Y: 1,
  B: 2, K: 2, R: 2,
  C: 3, G: 3, L: 3, S: 3,
  D: 4, M: 4, T: 4,
  E: 5, H: 5, N: 5, X: 5,
  U: 6, V: 6, W: 6,
  O: 7, Z: 7,
  F: 8, P: 8,
};
const PYTHAGOREAN: Record<string, number> = {
  A: 1, J: 1, S: 1, B: 2, K: 2, T: 2, C: 3, L: 3, U: 3,
  D: 4, M: 4, V: 4, E: 5, N: 5, W: 5, F: 6, O: 6, X: 6,
  G: 7, P: 7, Y: 7, H: 8, Q: 8, Z: 8, I: 9, R: 9,
};

function reduceNum(n: number): number {
  let x = Math.abs(Math.floor(n));
  while (x > 9) {
    x = String(x).split('').reduce((a, b) => a + Number(b), 0);
  }
  return x || 1;
}

const NUM_TRAITS: Record<number, { planet: string; luckyColors: string[]; luckyDays: string[]; friendly: number[] }> = {
  1: { planet: 'Sun', luckyColors: ['Gold', 'Saffron', 'Cream'], luckyDays: ['Sunday', 'Monday'], friendly: [1, 2, 3, 5, 9] },
  2: { planet: 'Moon', luckyColors: ['White', 'Silver', 'Light Teal'], luckyDays: ['Monday', 'Friday'], friendly: [1, 2, 5, 6] },
  3: { planet: 'Jupiter', luckyColors: ['Yellow', 'Saffron', 'Gold'], luckyDays: ['Thursday', 'Tuesday'], friendly: [1, 3, 5, 9] },
  4: { planet: 'Rahu', luckyColors: ['Electric Blue', 'Grey', 'Cream'], luckyDays: ['Saturday', 'Sunday'], friendly: [1, 5, 6, 7] },
  5: { planet: 'Mercury', luckyColors: ['Emerald Green', 'White', 'Ivory'], luckyDays: ['Wednesday', 'Friday'], friendly: [1, 2, 3, 5, 6] },
  6: { planet: 'Venus', luckyColors: ['Pearl White', 'Sky Blue', 'Pink'], luckyDays: ['Friday', 'Wednesday'], friendly: [1, 5, 6, 7] },
  7: { planet: 'Ketu', luckyColors: ['Soft Teal', 'Off-white', 'Light Green'], luckyDays: ['Monday', 'Thursday'], friendly: [1, 2, 4, 5, 6] },
  8: { planet: 'Saturn', luckyColors: ['Deep Indigo', 'Navy', 'Grey'], luckyDays: ['Saturday', 'Friday'], friendly: [4, 5, 6, 8] },
  9: { planet: 'Mars', luckyColors: ['Coral Red', 'Saffron', 'Maroon'], luckyDays: ['Tuesday', 'Thursday'], friendly: [1, 2, 3, 9] },
};

export function calculateNumerology(params: {
  name: string;
  dob: string;
  mobile?: string;
  businessName?: string;
  system?: 'chaldean' | 'pythagorean';
}) {
  const sys = params.system === 'pythagorean' ? PYTHAGOREAN : CHALDEAN;
  const digits = (params.dob || '1995-01-01').replace(/\D/g, '').split('').map(Number);
  const dayDigits = (params.dob || '1995-01-01').split('-')[2] || '1';
  const mulank = reduceNum(Number(dayDigits));
  const bhagyank = reduceNum(digits.reduce((a, b) => a + b, 0));

  const nameClean = (params.name || '').toUpperCase().replace(/[^A-Z]/g, '');
  const nameRaw = nameClean.split('').reduce((sum, ch) => sum + (sys[ch] || 0), 0);
  const nameNumber = reduceNum(nameRaw);

  // Lo Shu Grid counts 1..9
  const gridCounts: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0 };
  for (const d of digits) {
    if (d >= 1 && d <= 9) gridCounts[d]++;
  }
  gridCounts[mulank]++;
  gridCounts[bhagyank]++;
  const missing = Object.entries(gridCounts).filter(([, c]) => c === 0).map(([k]) => Number(k));
  const repeated = Object.entries(gridCounts).filter(([, c]) => c >= 2).map(([k, c]) => ({ num: Number(k), count: c }));

  const currentYear = new Date().getFullYear();
  const [, mm = '01', dd = '01'] = (params.dob || '1995-01-01').split('-');
  const personalYear = reduceNum(Number(dd) + Number(mm) + currentYear);

  const mobileClean = (params.mobile || '').replace(/\D/g, '');
  const mobileSum = mobileClean ? mobileClean.split('').reduce((a, b) => a + Number(b), 0) : 0;
  const mobileVibration = mobileSum ? reduceNum(mobileSum) : null;

  const traits = NUM_TRAITS[mulank];

  let businessAnalysis = null;
  if (params.businessName && params.businessName.trim()) {
    const bClean = params.businessName.toUpperCase().replace(/[^A-Z]/g, '');
    const bRaw = bClean.split('').reduce((s, ch) => s + (sys[ch] || 0), 0);
    const bNum = reduceNum(bRaw);
    const friendlyWithMulank = traits.friendly.includes(bNum);
    const friendlyWithBhagyank = NUM_TRAITS[bhagyank].friendly.includes(bNum);
    const suitability = friendlyWithMulank && friendlyWithBhagyank ? 'Strong' : friendlyWithMulank || friendlyWithBhagyank ? 'Moderate' : 'Needs Review';

    // Generate 4 auspicious spelling alternatives aligned to friendly numbers (e.g., 1, 5, 6)
    const targetNums = [5, 1, 6, 3].filter((t) => traits.friendly.includes(t));
    const additions = ['A', 'E', 'I', 'S', 'N', 'R', 'AA', 'EE', 'Y'];
    const base = params.businessName.trim();
    const suggestions: Array<{ spelling: string; compound: number; single: number }> = [];
    for (const add of additions) {
      if (suggestions.length >= 4) break;
      const cand = `${base}${add.toLowerCase()}`;
      const candClean = cand.toUpperCase().replace(/[^A-Z]/g, '');
      const cRaw = candClean.split('').reduce((s, ch) => s + (sys[ch] || 0), 0);
      const cSingle = reduceNum(cRaw);
      if (targetNums.includes(cSingle) && cSingle !== bNum) {
        suggestions.push({ spelling: cand, compound: cRaw, single: cSingle });
      }
    }
    if (suggestions.length < 3) {
      suggestions.push(
        { spelling: `${base}a`, compound: bRaw + (sys['A'] || 1), single: reduceNum(bRaw + (sys['A'] || 1)) },
        { spelling: `${base}e`, compound: bRaw + (sys['E'] || 5), single: reduceNum(bRaw + (sys['E'] || 5)) },
        { spelling: `${base}s`, compound: bRaw + (sys['S'] || 3), single: reduceNum(bRaw + (sys['S'] || 3)) }
      );
    }

    businessAnalysis = {
      businessName: base,
      compoundNumber: bRaw,
      singleNumber: bNum,
      suitability,
      luckyNumbers: traits.friendly,
      luckyColors: traits.luckyColors,
      luckyDays: traits.luckyDays,
      suggestions: suggestions.slice(0, 4),
    };
  }

  return {
    system: params.system || 'chaldean',
    mulank,
    bhagyank,
    nameCompound: nameRaw,
    nameNumber,
    personalYear,
    mobileVibration,
    gridCounts,
    missing,
    repeated,
    traits,
    businessAnalysis,
  };
}

// ==========================================
// Vastu Rule-Based Analysis
// ==========================================
export type Direction8 = 'N' | 'NE' | 'E' | 'SE' | 'S' | 'SW' | 'W' | 'NW';

const IDEAL_DIRS: Record<string, { good: Direction8[]; avoid: Direction8[]; label: string }> = {
  entrance: { good: ['N', 'NE', 'E'], avoid: ['SW'], label: 'Main Entrance' },
  kitchen: { good: ['SE', 'NW'], avoid: ['NE', 'SW'], label: 'Kitchen' },
  masterBedroom: { good: ['SW', 'W', 'S'], avoid: ['NE'], label: 'Master Bedroom' },
  poojaRoom: { good: ['NE', 'E', 'N'], avoid: ['S', 'SW', 'SE'], label: 'Pooja / Altar Room' },
  livingRoom: { good: ['N', 'NE', 'E', 'NW'], avoid: ['SW'], label: 'Living Room' },
  toilet: { good: ['NW', 'W', 'SE'], avoid: ['NE', 'SW', 'E'], label: 'Toilet / Bathroom' },
};

export function calculateVastu(input: {
  propertyType: 'home' | 'flat' | 'office' | 'shop';
  entrance: Direction8;
  rooms: Partial<Record<string, Direction8>>;
}) {
  let score = 60;
  const zoneStatus: Record<Direction8, 'good' | 'neutral' | 'attention'> = {
    N: 'good', NE: 'good', E: 'good', SE: 'neutral', S: 'neutral', SW: 'neutral', W: 'neutral', NW: 'neutral',
  };
  const doshas: Array<{ room: string; dir: string; issue: string; remedy: string }> = [];

  const check = (key: string, dir?: Direction8) => {
    if (!dir) return;
    const rule = IDEAL_DIRS[key];
    if (!rule) return;
    if (rule.good.includes(dir)) {
      score += 7;
      zoneStatus[dir] = 'good';
    } else if (rule.avoid.includes(dir)) {
      score -= 10;
      zoneStatus[dir] = 'attention';
      doshas.push({
        room: rule.label,
        dir,
        issue: `${rule.label} positioned in ${dir} is traditionally considered less balanced.`,
        remedy:
          key === 'entrance'
            ? 'Place a brass Swastika/Om symbol cleanly above the frame and keep lighting bright and clutter-free.'
            : key === 'kitchen'
              ? 'Use warm neutral tones, ensure proper ventilation, and place a small energized copper or Vastu pyramid cleanly away from heat.'
              : key === 'toilet'
                ? 'Keep the door closed, place a clean bowl of sea salt replaced weekly, and use subtle earthy tones.'
                : 'Keep this zone spotless, well-lit, and balanced with a small Sri Yantra or natural indoor plant where appropriate.',
      });
    } else {
      score += 2;
    }
  };

  check('entrance', input.entrance);
  for (const [k, d] of Object.entries(input.rooms || {})) {
    check(k, d);
  }

  const finalScore = Math.max(25, Math.min(98, Math.round(score)));
  const rating = finalScore >= 80 ? 'Harmonious' : finalScore >= 60 ? 'Balanced with Minor Adjustments' : 'Needs Gentle Remedies';
  return {
    propertyType: input.propertyType,
    score: finalScore,
    rating,
    doshas,
    zoneStatus,
    recommendedProducts: ['copper-sri-yantra', 'vyapar-vriddhi-yantra', 'om-rudraksha-silver-pendant'],
  };
}

// ==========================================
// Real Transit Horoscope Generator (12 Rashis)
// ==========================================
export function calculateTransitSnapshot(dateStr: string) {
  const utc = parseBirthDateUTC(dateStr, '06:00', 330);
  const time = Astronomy.MakeTime(utc);
  const ayan = getLahiriAyanamsa(utc);
  const sunR = rashiInfo(norm360(getTropicalLongitude(Astronomy.Body.Sun, time) - ayan)).rashiIndex;
  const moonR = rashiInfo(norm360(getTropicalLongitude(Astronomy.Body.Moon, time) - ayan)).rashiIndex;
  const jupR = rashiInfo(norm360(getTropicalLongitude(Astronomy.Body.Jupiter, time) - ayan)).rashiIndex;
  const satR = rashiInfo(norm360(getTropicalLongitude(Astronomy.Body.Saturn, time) - ayan)).rashiIndex;
  return { sunR, moonR, jupR, satR, date: dateStr };
}

export function buildHoroscopeTemplate(rashiIndex: number, period: 'daily' | 'weekly' | 'monthly', lang: 'en' | 'hi' | 'hinglish', dateStr: string) {
  const snap = calculateTransitSnapshot(dateStr);
  const moonHouse = ((snap.moonR - rashiIndex + 12) % 12) + 1;
  const jupHouse = ((snap.jupR - rashiIndex + 12) % 12) + 1;
  const satHouse = ((snap.satR - rashiIndex + 12) % 12) + 1;
  const rashi = RASHIS[rashiIndex];
  const periodWord = {
    en: period === 'daily' ? 'Today' : period === 'weekly' ? 'This Week' : 'This Month',
    hi: period === 'daily' ? 'आज' : period === 'weekly' ? 'इस सप्ताह' : 'इस माह',
    hinglish: period === 'daily' ? 'Aaj' : period === 'weekly' ? 'Is Hafte' : 'Is Mahine',
  }[lang];

  const tone = [1, 3, 5, 6, 9, 10, 11].includes(moonHouse) ? 'supportive' : [8, 12].includes(moonHouse) ? 'reflective' : 'steady';

  if (lang === 'hi') {
    return {
      rashi: rashi.hi,
      rashiSlug: rashi.slug,
      period,
      date: dateStr,
      summary: `${periodWord} चंद्रमा आपकी राशि से ${moonHouse}वें भाव में, बृहस्पति ${jupHouse}वें और शनि ${satHouse}वें भाव में गोचर कर रहे हैं। यह समय ${tone === 'supportive' ? 'सकारात्मक संवाद और संतुलित प्रगति' : tone === 'reflective' ? 'धैर्य, आत्मचिंतन और अनावश्यक जल्दबाज़ी से बचने' : 'नियमित कार्य व स्थिर निर्णय लेने'} के लिए उपयुक्त है।`,
      career: `कार्यक्षेत्र में ${RASHIS[rashiIndex].lord} की प्रेरणा से स्पष्ट योजना बनाएं और सहयोगियों के साथ मधुर व्यवहार रखें।`,
      relationships: `पारिवारिक और निजी संवाद में विनम्रता व सुनने की भावना से सौहार्द बढ़ेगा।`,
      wellbeing: `नियमित दिनचर्या, पर्याप्त जल और कुछ मिनट ध्यान से मानसिक शांति बनी रहेगी।`,
      luckyColor: NUM_TRAITS[(rashiIndex % 9) + 1].luckyColors[0],
      luckyNumber: ((rashiIndex + moonHouse) % 9) + 1,
      transits: { moonHouse, jupHouse, satHouse },
    };
  }

  if (lang === 'hinglish') {
    return {
      rashi: rashi.en,
      rashiSlug: rashi.slug,
      period,
      date: dateStr,
      summary: `${periodWord} Moon aapki rashi se house ${moonHouse} mein, Jupiter house ${jupHouse} aur Saturn house ${satHouse} mein transit kar rahe hain. Yeh samay ${tone === 'supportive' ? 'positive progress aur clear communication' : tone === 'reflective' ? 'patience, reflection aur calm decisions' : 'steady routine aur focused kaam'} ke liye accha hai.`,
      career: `Career mein structured planning rakhein aur important commitments soch-samajh kar lein.`,
      relationships: `Family aur partner ke saath gentle baat-cheet se warmth bani rahegi.`,
      wellbeing: `Light routine, paani aur thoda dhyan mind ko fresh rakhega.`,
      luckyColor: NUM_TRAITS[(rashiIndex % 9) + 1].luckyColors[0],
      luckyNumber: ((rashiIndex + moonHouse) % 9) + 1,
      transits: { moonHouse, jupHouse, satHouse },
    };
  }

  return {
    rashi: rashi.en,
    rashiSlug: rashi.slug,
    period,
    date: dateStr,
    summary: `${periodWord}, the transiting Moon moves through your ${moonHouse}${['st', 'nd', 'rd'][moonHouse - 1] || 'th'} house while Jupiter activates house ${jupHouse} and Saturn steadies house ${satHouse}. Expect a ${tone} rhythm suited to ${tone === 'supportive' ? 'purposeful initiative and clear conversation' : tone === 'reflective' ? 'patience, rest, and thoughtful review before major choices' : 'consistent daily progress and grounded commitments'}.`,
    career: `Stay organized at work and verify details carefully; steady effort brings calm clarity.`,
    relationships: `Approach loved ones with patience and attentive listening to nurture harmony.`,
    wellbeing: `Keep meals light, hydrate well, and spare a quiet few minutes for breathwork or prayer.`,
    luckyColor: NUM_TRAITS[(rashiIndex % 9) + 1].luckyColors[0],
    luckyNumber: ((rashiIndex + moonHouse) % 9) + 1,
    transits: { moonHouse, jupHouse, satHouse },
  };
}

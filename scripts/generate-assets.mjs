import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const DEFAULTS_DIR = path.resolve(process.cwd(), 'public', 'defaults');
const PUBLIC_DIR = path.resolve(process.cwd(), 'public');
const UPLOADS_DIR = path.resolve(process.cwd(), 'public', 'uploads');

fs.mkdirSync(DEFAULTS_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });
fs.writeFileSync(path.join(UPLOADS_DIR, '.gitkeep'), '');

// Helper to wrap sacred vector artwork on a warm luminous ivory/saffron canvas
function makeSvg({ w = 800, h = 600, bg1 = '#FFFDF8', bg2 = '#FFF1D6', accent = '#FF9800', inner, label = '' }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${label}">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${bg1}"/>
      <stop offset="100%" stop-color="${bg2}"/>
    </linearGradient>
    <radialGradient id="halo" cx="50%" cy="46%" r="48%">
      <stop offset="0%" stop-color="#FFB300" stop-opacity="0.32"/>
      <stop offset="65%" stop-color="#FF9800" stop-opacity="0.09"/>
      <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="gold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFD54F"/>
      <stop offset="50%" stop-color="#FF9800"/>
      <stop offset="100%" stop-color="#C77800"/>
    </linearGradient>
    <linearGradient id="indigo" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#2D2D5E"/>
      <stop offset="100%" stop-color="#1B1B3A"/>
    </linearGradient>
    <linearGradient id="teal" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#4DD0E1"/>
      <stop offset="100%" stop-color="#00838F"/>
    </linearGradient>
  </defs>
  <rect width="${w}" height="${h}" fill="url(#bg)"/>
  <circle cx="${w / 2}" cy="${h * 0.46}" r="${Math.min(w, h) * 0.46}" fill="url(#halo)"/>
  <rect x="18" y="18" width="${w - 36}" height="${h - 36}" rx="20" fill="none" stroke="${accent}" stroke-opacity="0.28" stroke-width="1.5"/>
  <rect x="26" y="26" width="${w - 52}" height="${h - 52}" rx="15" fill="none" stroke="${accent}" stroke-opacity="0.14" stroke-width="1" stroke-dasharray="5 6"/>
  ${inner}
</svg>`;
}

function makeMandalaRings(cx, cy, r, stroke = '#FF9800') {
  let petals = '';
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI * 2) / 16;
    const px = (cx + Math.cos(a) * r * 0.88).toFixed(1);
    const py = (cy + Math.sin(a) * r * 0.88).toFixed(1);
    petals += `<circle cx="${px}" cy="${py}" r="${(r * 0.09).toFixed(1)}" fill="none" stroke="${stroke}" stroke-opacity="0.32" stroke-width="1.2"/>`;
  }
  return `
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${stroke}" stroke-opacity="0.28" stroke-width="1.6"/>
    <circle cx="${cx}" cy="${cy}" r="${r * 0.82}" fill="none" stroke="${stroke}" stroke-opacity="0.2" stroke-width="1"/>
    ${petals}
  `;
}

// 1. Brand Logo (square, clean iconic Om + Surya rays + Lotus)
fs.writeFileSync(
  path.join(DEFAULTS_DIR, 'logo.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="128" height="128" role="img" aria-label="Naman Vedic Astro Logo">
  <defs>
    <linearGradient id="lg1" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFB300"/>
      <stop offset="55%" stop-color="#FF9800"/>
      <stop offset="100%" stop-color="#D86C00"/>
    </linearGradient>
    <linearGradient id="lg2" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#2D2D5E"/>
      <stop offset="100%" stop-color="#1B1B3A"/>
    </linearGradient>
  </defs>
  <rect width="128" height="128" rx="30" fill="url(#lg2)"/>
  <circle cx="64" cy="64" r="49" fill="none" stroke="url(#lg1)" stroke-width="3"/>
  <circle cx="64" cy="64" r="42" fill="none" stroke="#FFD54F" stroke-opacity="0.45" stroke-width="1.2" stroke-dasharray="3 4"/>
  <path d="M64 10 L68 20 L60 20 Z M64 118 L68 108 L60 108 Z M10 64 L20 60 L20 68 Z M118 64 L108 60 L108 68 Z" fill="#FFB300"/>
  <text x="64" y="80" text-anchor="middle" font-family="'Noto Sans Devanagari', Georgia, serif" font-size="56" font-weight="700" fill="url(#lg1)">ॐ</text>
  <circle cx="64" cy="96" r="3" fill="#4DD0E1"/>
</svg>`
);

// 2. Core Sacred Illustrations (14 required + extras)
const coreArt = {
  'havan-kund': makeSvg({
    label: 'Sacred Havan Kund',
    inner: `
      ${makeMandalaRings(400, 290, 200)}
      <path d="M350 285 C330 230, 365 185, 400 120 C435 185, 470 230, 450 285 Z" fill="url(#gold)" opacity="0.92"/>
      <path d="M372 285 C362 245, 385 210, 400 165 C415 210, 438 245, 428 285 Z" fill="#FFF8E1"/>
      <polygon points="270,290 530,290 485,350 315,350" fill="#B5651D" stroke="#8B4513" stroke-width="3"/>
      <polygon points="295,350 505,350 465,405 335,405" fill="#9C4D17" stroke="#6E330B" stroke-width="3"/>
      <polygon points="325,405 475,405 450,442 350,442" fill="#7D3B10"/>
      <rect x="255" y="280" width="290" height="16" rx="4" fill="url(#gold)"/>
      <circle cx="320" cy="240" r="6" fill="#FFD54F"/>
      <circle cx="480" cy="225" r="5" fill="#FF9800"/>
      <circle cx="400" cy="95" r="4" fill="#FFD54F"/>
      <text x="400" y="510" text-anchor="middle" font-family="Georgia, serif" font-size="24" fill="#1B1B3A" opacity="0.82">Sacred Havan &amp; Yagya</text>
    `,
  }),
  diya: makeSvg({
    label: 'Sacred Oil Diya',
    inner: `
      ${makeMandalaRings(400, 290, 195)}
      <path d="M400 140 C432 200, 442 240, 400 268 C358 240, 368 200, 400 140 Z" fill="url(#gold)"/>
      <path d="M400 175 C418 212, 422 238, 400 256 C378 238, 382 212, 400 175 Z" fill="#FFFDF2"/>
      <path d="M230 300 Q400 272 570 300 Q555 415 400 420 Q245 415 230 300 Z" fill="#C46A21" stroke="#8C430E" stroke-width="3"/>
      <ellipse cx="400" cy="300" rx="168" ry="26" fill="#8C430E"/>
      <ellipse cx="400" cy="300" rx="146" ry="18" fill="#FFB300" opacity="0.55"/>
      <path d="M270 345 Q400 375 530 345" fill="none" stroke="#FFD54F" stroke-width="3" stroke-dasharray="6 7"/>
      <text x="400" y="510" text-anchor="middle" font-family="Georgia, serif" font-size="24" fill="#1B1B3A" opacity="0.82">Divine Light &amp; Guidance</text>
    `,
  }),
  kalash: makeSvg({
    label: 'Mangal Kalash',
    inner: `
      ${makeMandalaRings(400, 295, 195)}
      <ellipse cx="340" cy="215" rx="46" ry="18" transform="rotate(-38 340 215)" fill="#2E7D32"/>
      <ellipse cx="460" cy="215" rx="46" ry="18" transform="rotate(38 460 215)" fill="#2E7D32"/>
      <ellipse cx="365" cy="195" rx="38" ry="15" transform="rotate(-62 365 195)" fill="#43A047"/>
      <ellipse cx="435" cy="195" rx="38" ry="15" transform="rotate(62 435 195)" fill="#43A047"/>
      <circle cx="400" cy="182" r="46" fill="#8D5524" stroke="#5D3614" stroke-width="2.5"/>
      <path d="M350 238 L450 238 L434 270 Q515 305 495 390 Q475 450 400 452 Q325 450 305 390 Q285 305 366 270 Z" fill="url(#gold)" stroke="#9E6200" stroke-width="2.5"/>
      <rect x="342" y="232" width="116" height="14" rx="7" fill="#C77800"/>
      <path d="M375 335 h50 M400 310 v50 M375 310 v25 M425 360 v-25 M400 310 h25 M400 360 h-25" stroke="#B71C1C" stroke-width="5" stroke-linecap="round"/>
      <text x="400" y="510" text-anchor="middle" font-family="Georgia, serif" font-size="24" fill="#1B1B3A" opacity="0.82">Mangal Kalash</text>
    `,
  }),
  om: makeSvg({
    label: 'Sacred Om Symbol',
    inner: `
      ${makeMandalaRings(400, 290, 210)}
      <circle cx="400" cy="290" r="145" fill="url(#indigo)"/>
      <circle cx="400" cy="290" r="133" fill="none" stroke="url(#gold)" stroke-width="3"/>
      <text x="400" y="340" text-anchor="middle" font-family="'Noto Sans Devanagari', Georgia, serif" font-size="168" font-weight="700" fill="url(#gold)">ॐ</text>
      <text x="400" y="510" text-anchor="middle" font-family="Georgia, serif" font-size="24" fill="#1B1B3A" opacity="0.82">Pranava Om</text>
    `,
  }),
  shankh: makeSvg({
    label: 'Sacred Shankh Conch',
    inner: `
      ${makeMandalaRings(400, 290, 195)}
      <path d="M245 310 C275 215, 390 175, 495 210 C550 230, 560 285, 515 320 C475 352, 415 385, 325 375 C270 370, 232 342, 245 310 Z" fill="#FFFDF8" stroke="#C77800" stroke-width="3.5"/>
      <path d="M315 245 Q405 225 465 268 Q415 325 325 340" fill="none" stroke="#FFB300" stroke-width="3"/>
      <path d="M350 265 Q410 255 435 282 Q400 312 355 318" fill="none" stroke="#FF9800" stroke-width="2.2"/>
      <path d="M295 360 Q400 385 505 335" fill="none" stroke="#00ACC1" stroke-width="2" stroke-dasharray="4 6"/>
      <text x="400" y="510" text-anchor="middle" font-family="Georgia, serif" font-size="24" fill="#1B1B3A" opacity="0.82">Dakshinavarti Shankh</text>
    `,
  }),
  shivling: makeSvg({
    label: 'Sacred Shivling',
    inner: `
      ${makeMandalaRings(400, 290, 200)}
      <path d="M342 320 L342 215 C342 152, 458 152, 458 215 L458 320 Z" fill="url(#indigo)"/>
      <path d="M362 215 H438 M362 232 H438 M362 249 H438" stroke="#FFFDF5" stroke-width="4" stroke-linecap="round"/>
      <circle cx="400" cy="232" r="7" fill="#D32F2F"/>
      <ellipse cx="400" cy="336" rx="145" ry="30" fill="#393961"/>
      <path d="M265 338 L535 338 L595 352 L535 366 L265 366 Q245 352 265 338 Z" fill="url(#indigo)"/>
      <rect x="295" y="366" width="210" height="44" rx="12" fill="url(#gold)"/>
      <rect x="255" y="408" width="290" height="22" rx="8" fill="#8D5524"/>
      <text x="400" y="510" text-anchor="middle" font-family="Georgia, serif" font-size="24" fill="#1B1B3A" opacity="0.82">Mahadev Anushthan</text>
    `,
  }),
  ganesh: makeSvg({
    label: 'Shree Ganesh',
    inner: `
      ${makeMandalaRings(400, 290, 205)}
      <circle cx="400" cy="285" r="142" fill="#FFF3D6" stroke="url(#gold)" stroke-width="3"/>
      <path d="M400 175 C360 175, 340 210, 345 245 C315 230, 290 250, 295 285 C300 315, 330 325, 355 310 C362 345, 392 360, 412 390 C425 408, 452 400, 448 378 C442 355, 415 350, 412 320 C442 328, 495 322, 505 285 C512 250, 488 230, 455 245 C460 210, 440 175, 400 175 Z" fill="url(#gold)" stroke="#A65E00" stroke-width="2.5"/>
      <path d="M372 175 L400 132 L428 175 Z" fill="#D32F2F"/>
      <circle cx="400" cy="222" r="5" fill="#B71C1C"/>
      <text x="400" y="476" text-anchor="middle" font-family="'Noto Sans Devanagari', Georgia, serif" font-size="26" font-weight="700" fill="#1B1B3A">श्री गणेशाय नमः</text>
    `,
  }),
  navgraha: makeSvg({
    label: 'Navgraha Mandala',
    inner: `
      <circle cx="400" cy="285" r="175" fill="none" stroke="url(#gold)" stroke-width="2.5"/>
      <circle cx="400" cy="285" r="118" fill="none" stroke="#1B1B3A" stroke-opacity="0.22" stroke-width="1.5"/>
      <circle cx="400" cy="285" r="40" fill="url(#gold)"/>
      <text x="400" y="294" text-anchor="middle" font-size="14" font-weight="700" fill="#1B1B3A">Surya</text>
      ${[
        ['Chandra', '#B0BEC5', 0],
        ['Mangal', '#E53935', 45],
        ['Budh', '#43A047', 90],
        ['Guru', '#FFB300', 135],
        ['Shukra', '#EC407A', 180],
        ['Shani', '#1B1B3A', 225],
        ['Rahu', '#546E7A', 270],
        ['Ketu', '#8D6E63', 315],
      ]
        .map(([name, color, deg]) => {
          const rad = ((deg - 90) * Math.PI) / 180;
          const x = (400 + Math.cos(rad) * 146).toFixed(1);
          const y = (285 + Math.sin(rad) * 146).toFixed(1);
          return `<circle cx="${x}" cy="${y}" r="26" fill="${color}" stroke="#FFFFFF" stroke-width="3"/>
                  <text x="${x}" y="${Number(y) + 4}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#FFFFFF">${name}</text>`;
        })
        .join('')}
      <text x="400" y="512" text-anchor="middle" font-family="Georgia, serif" font-size="24" fill="#1B1B3A" opacity="0.82">Navgraha Shanti</text>
    `,
  }),
  rudraksha: makeSvg({
    label: 'Certified Rudraksha',
    inner: `
      ${makeMandalaRings(400, 290, 195)}
      <circle cx="400" cy="285" r="108" fill="#6D3B1F" stroke="#43210E" stroke-width="4"/>
      <ellipse cx="400" cy="285" rx="76" ry="104" fill="none" stroke="#9C5B33" stroke-width="3"/>
      <ellipse cx="400" cy="285" rx="44" ry="104" fill="none" stroke="#9C5B33" stroke-width="3"/>
      <line x1="400" y1="181" x2="400" y2="389" stroke="#3D1C0B" stroke-width="3.5"/>
      <line x1="292" y1="285" x2="508" y2="285" stroke="#43210E" stroke-width="2.5" stroke-dasharray="8 6"/>
      <circle cx="400" cy="285" r="22" fill="#3D1C0B"/>
      <circle cx="400" cy="285" r="11" fill="#FFB300"/>
      <text x="400" y="510" text-anchor="middle" font-family="Georgia, serif" font-size="24" fill="#1B1B3A" opacity="0.82">Nepal Rudraksha</text>
    `,
  }),
  gemstones: makeSvg({
    label: 'Certified Vedic Gemstones',
    inner: `
      ${makeMandalaRings(400, 290, 200)}
      <polygon points="400,140 505,215 470,385 330,385 295,215" fill="url(#teal)" stroke="#006064" stroke-width="3"/>
      <polygon points="400,140 448,230 400,385 352,230" fill="#80DEEA" opacity="0.55"/>
      <polygon points="295,215 352,230 400,140" fill="#E0F7FA" opacity="0.72"/>
      <polygon points="505,215 448,230 400,140" fill="#00ACC1" opacity="0.65"/>
      <polygon points="295,215 352,230 330,385" fill="#00838F" opacity="0.6"/>
      <polygon points="505,215 448,230 470,385" fill="#006064" opacity="0.45"/>
      <circle cx="370" cy="200" r="8" fill="#FFFFFF" opacity="0.85"/>
      <text x="400" y="510" text-anchor="middle" font-family="Georgia, serif" font-size="24" fill="#1B1B3A" opacity="0.82">Lab-Certified Gemstones</text>
    `,
  }),
  yantra: makeSvg({
    label: 'Sacred Sri Yantra',
    inner: `
      <rect x="235" y="120" width="330" height="330" fill="url(#gold)" rx="12" opacity="0.92"/>
      <rect x="255" y="140" width="290" height="290" fill="none" stroke="#1B1B3A" stroke-width="3"/>
      <circle cx="400" cy="285" r="126" fill="#FFF8EC" stroke="#1B1B3A" stroke-width="2.5"/>
      <polygon points="400,170 500,342 300,342" fill="none" stroke="#B71C1C" stroke-width="2.6"/>
      <polygon points="400,400 500,228 300,228" fill="none" stroke="#1B1B3A" stroke-width="2.6"/>
      <polygon points="400,198 475,326 325,326" fill="none" stroke="#B71C1C" stroke-width="2"/>
      <polygon points="400,372 475,244 325,244" fill="none" stroke="#1B1B3A" stroke-width="2"/>
      <circle cx="400" cy="285" r="9" fill="#B71C1C"/>
      <text x="400" y="510" text-anchor="middle" font-family="Georgia, serif" font-size="24" fill="#1B1B3A" opacity="0.82">Energised Vedic Yantra</text>
    `,
  }),
  lotus: makeSvg({
    label: 'Sacred Lotus',
    inner: `
      ${makeMandalaRings(400, 305, 190)}
      ${[-60, -35, -12, 12, 35, 60]
        .map(
          (ang) =>
            `<ellipse cx="400" cy="260" rx="34" ry="96" transform="rotate(${ang} 400 355)" fill="#F8BBD0" stroke="#C2185B" stroke-width="2" opacity="0.9"/>`
        )
        .join('')}
      <ellipse cx="400" cy="252" rx="30" ry="102" fill="#FCE4EC" stroke="#C2185B" stroke-width="2"/>
      <ellipse cx="400" cy="365" rx="145" ry="22" fill="#2E7D32" opacity="0.72"/>
      <text x="400" y="510" text-anchor="middle" font-family="Georgia, serif" font-size="24" fill="#1B1B3A" opacity="0.82">Purity &amp; Harmony</text>
    `,
  }),
  'zodiac-wheel': makeSvg({
    label: 'Vedic Zodiac Wheel',
    inner: `
      <circle cx="400" cy="285" r="185" fill="url(#indigo)"/>
      <circle cx="400" cy="285" r="172" fill="none" stroke="url(#gold)" stroke-width="3"/>
      <circle cx="400" cy="285" r="118" fill="none" stroke="url(#gold)" stroke-width="2"/>
      <circle cx="400" cy="285" r="46" fill="url(#gold)"/>
      ${Array.from({ length: 12 })
        .map((_, i) => {
          const a = (i * Math.PI * 2) / 12;
          const x1 = (400 + Math.cos(a) * 118).toFixed(1);
          const y1 = (285 + Math.sin(a) * 118).toFixed(1);
          const x2 = (400 + Math.cos(a) * 172).toFixed(1);
          const y2 = (285 + Math.sin(a) * 172).toFixed(1);
          const mid = a + Math.PI / 12;
          const tx = (400 + Math.cos(mid) * 145).toFixed(1);
          const ty = (285 + Math.sin(mid) * 145).toFixed(1);
          const symbols = ['♈','♉','♊','♋','♌','♍','♎','♏','♐','♑','♒','♓'];
          return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#FFD54F" stroke-width="1.5"/>
                  <text x="${tx}" y="${Number(ty) + 6}" text-anchor="middle" font-size="20" fill="#FFE082">${symbols[i]}</text>`;
        })
        .join('')}
      <text x="400" y="295" text-anchor="middle" font-family="'Noto Sans Devanagari', Georgia, serif" font-size="30" font-weight="700" fill="#1B1B3A">ॐ</text>
      <text x="400" y="514" text-anchor="middle" font-family="Georgia, serif" font-size="24" fill="#1B1B3A" opacity="0.82">Jyotish Chakra</text>
    `,
  }),
  temple: makeSvg({
    label: 'Vedic Temple',
    inner: `
      ${makeMandalaRings(400, 290, 200)}
      <path d="M400 105 L438 195 L465 305 L335 305 L362 195 Z" fill="url(#gold)" stroke="#9E6200" stroke-width="2.5"/>
      <polygon points="392,105 408,105 400,72" fill="#D32F2F"/>
      <path d="M400 72 L435 84 L400 96 Z" fill="#FF9800"/>
      <rect x="290" y="305" width="220" height="122" rx="4" fill="#FFF3D6" stroke="#C77800" stroke-width="2.5"/>
      <path d="M365 427 L365 362 C365 338, 435 338, 435 362 L435 427 Z" fill="url(#indigo)"/>
      <rect x="260" y="427" width="280" height="22" rx="5" fill="#C77800"/>
      <rect x="312" y="325" width="18" height="102" fill="#FFB300"/>
      <rect x="470" y="325" width="18" height="102" fill="#FFB300"/>
      <text x="400" y="510" text-anchor="middle" font-family="Georgia, serif" font-size="24" fill="#1B1B3A" opacity="0.82">Vedic Temple Rituals</text>
    `,
  }),
  'swami-ji': makeSvg({
    w: 640,
    h: 760,
    bg1: '#FFFDF7',
    bg2: '#FFECC7',
    label: 'Swami Naman Maharaj Ji Jyotish',
    inner: `
      ${makeMandalaRings(320, 290, 220)}
      <circle cx="320" cy="285" r="148" fill="#FFF3D6" stroke="url(#gold)" stroke-width="4"/>
      <circle cx="320" cy="285" r="134" fill="none" stroke="#FF9800" stroke-opacity="0.3" stroke-width="1.5" stroke-dasharray="6 6"/>
      <!-- Dignified spiritual portrait silhouette placeholder -->
      <path d="M180 560 C190 450, 240 410, 320 410 C400 410, 450 450, 460 560 Z" fill="#FF9800" stroke="#C77800" stroke-width="2.5"/>
      <path d="M250 422 L320 495 L390 422" fill="#FFF8EC" stroke="#FFB300" stroke-width="2"/>
      <circle cx="320" cy="310" r="74" fill="#F2C9A0" stroke="#C77800" stroke-width="2"/>
      <path d="M258 282 C266 238, 374 238, 382 282 C360 264, 280 264, 258 282 Z" fill="#1B1B3A"/>
      <path d="M312 276 L320 302 L328 276" fill="none" stroke="#FFFDF5" stroke-width="3.5" stroke-linecap="round"/>
      <circle cx="320" cy="292" r="4.5" fill="#D32F2F"/>
      <path d="M294 316 Q304 310 312 316 M328 316 Q336 310 346 316" fill="none" stroke="#1B1B3A" stroke-width="3" stroke-linecap="round"/>
      <path d="M300 346 Q320 360 340 346" fill="none" stroke="#8C430E" stroke-width="2.8" stroke-linecap="round"/>
      <rect x="85" y="590" width="470" height="96" rx="16" fill="#FFFFFF" fill-opacity="0.92" stroke="#FFB300" stroke-width="1.5"/>
      <text x="320" y="632" text-anchor="middle" font-family="Georgia, serif" font-size="26" font-weight="700" fill="#1B1B3A">Swami Naman Maharaj Ji</text>
      <text x="320" y="664" text-anchor="middle" font-family="sans-serif" font-size="16" fill="#C77800">Vedic Jyotish &amp; Yagya Acharya</text>
    `,
  }),
  'numerology': makeSvg({
    label: 'Vedic Numerology Grid',
    inner: `
      ${makeMandalaRings(400, 290, 200)}
      <rect x="260" y="150" width="280" height="280" rx="18" fill="#FFFFFF" stroke="url(#gold)" stroke-width="4"/>
      <line x1="353" y1="150" x2="353" y2="430" stroke="#FFB300" stroke-width="2"/>
      <line x1="447" y1="150" x2="447" y2="430" stroke="#FFB300" stroke-width="2"/>
      <line x1="260" y1="243" x2="540" y2="243" stroke="#FFB300" stroke-width="2"/>
      <line x1="260" y1="337" x2="540" y2="337" stroke="#FFB300" stroke-width="2"/>
      ${[['4',306,208],['9',400,208],['2',494,208],['3',306,302],['5',400,302],['7',494,302],['8',306,396],['1',400,396],['6',494,396]]
        .map(([n,x,y]) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Georgia, serif" font-size="42" font-weight="700" fill="#1B1B3A">${n}</text>`).join('')}
      <text x="400" y="510" text-anchor="middle" font-family="Georgia, serif" font-size="24" fill="#1B1B3A" opacity="0.82">Ank Jyotish &amp; Lo Shu</text>
    `,
  }),
  'vastu': makeSvg({
    label: 'Vastu Purusha Compass',
    inner: `
      <circle cx="400" cy="285" r="180" fill="#FFFFFF" stroke="url(#gold)" stroke-width="4"/>
      <polygon points="400,120 426,260 400,285 374,260" fill="#00ACC1"/>
      <polygon points="400,450 426,310 400,285 374,310" fill="#FF9800"/>
      <polygon points="565,285 426,310 400,285 426,260" fill="#FFB300"/>
      <polygon points="235,285 374,310 400,285 374,260" fill="#1B1B3A"/>
      <circle cx="400" cy="285" r="24" fill="#FFFFFF" stroke="#1B1B3A" stroke-width="3"/>
      <text x="400" y="92" text-anchor="middle" font-size="20" font-weight="700" fill="#00838F">N</text>
      <text x="400" y="492" text-anchor="middle" font-size="20" font-weight="700" fill="#E67E00">S</text>
      <text x="605" y="292" text-anchor="middle" font-size="20" font-weight="700" fill="#C77800">E</text>
      <text x="195" y="292" text-anchor="middle" font-size="20" font-weight="700" fill="#1B1B3A">W</text>
    `,
  }),
  'matching': makeSvg({
    label: 'Kundali Milan 36 Guna',
    inner: `
      ${makeMandalaRings(400, 290, 200)}
      <circle cx="330" cy="285" r="96" fill="#00ACC1" fill-opacity="0.16" stroke="#00ACC1" stroke-width="3.5"/>
      <circle cx="470" cy="285" r="96" fill="#FF9800" fill-opacity="0.16" stroke="#FF9800" stroke-width="3.5"/>
      <text x="400" y="278" text-anchor="middle" font-family="Georgia, serif" font-size="38" font-weight="700" fill="#1B1B3A">36</text>
      <text x="400" y="308" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="600" fill="#C77800">Guna Milan</text>
      <text x="400" y="510" text-anchor="middle" font-family="Georgia, serif" font-size="24" fill="#1B1B3A" opacity="0.82">Ashtakoota Matching</text>
    `,
  }),
  'mala': makeSvg({
    label: 'Sacred Japa Mala',
    inner: `
      ${makeMandalaRings(400, 290, 195)}
      ${Array.from({ length: 18 })
        .map((_, i) => {
          const a = (i * Math.PI * 2) / 18;
          const x = (400 + Math.cos(a) * 125).toFixed(1);
          const y = (275 + Math.sin(a) * 125).toFixed(1);
          return `<circle cx="${x}" cy="${y}" r="18" fill="${i % 2 === 0 ? '#8D4925' : '#A85F34'}" stroke="#5C2D14" stroke-width="2"/>`;
        })
        .join('')}
      <circle cx="400" cy="400" r="24" fill="url(#gold)" stroke="#9E6200" stroke-width="2.5"/>
      <path d="M394 424 L388 462 L412 462 L406 424 Z" fill="#D32F2F"/>
      <text x="400" y="512" text-anchor="middle" font-family="Georgia, serif" font-size="24" fill="#1B1B3A" opacity="0.82">Sacred Japa Mala</text>
    `,
  }),
  'bracelet': makeSvg({
    label: 'Crystal Bracelet',
    inner: `
      ${makeMandalaRings(400, 290, 195)}
      ${Array.from({ length: 14 })
        .map((_, i) => {
          const a = (i * Math.PI * 2) / 14;
          const x = (400 + Math.cos(a) * 116).toFixed(1);
          const y = (285 + Math.sin(a) * 116).toFixed(1);
          const cols = ['#4DD0E1', '#FFB300', '#9575CD', '#81C784', '#F06292'];
          return `<circle cx="${x}" cy="${y}" r="22" fill="${cols[i % cols.length]}" stroke="#FFFFFF" stroke-width="3"/>`;
        })
        .join('')}
      <text x="400" y="510" text-anchor="middle" font-family="Georgia, serif" font-size="24" fill="#1B1B3A" opacity="0.82">Healing Crystal Bracelet</text>
    `,
  }),
  'pendant': makeSvg({
    label: 'Sacred Pendant',
    inner: `
      ${makeMandalaRings(400, 290, 190)}
      <path d="M315 110 Q400 215 485 110" fill="none" stroke="url(#gold)" stroke-width="6"/>
      <circle cx="400" cy="238" r="14" fill="none" stroke="url(#gold)" stroke-width="5"/>
      <circle cx="400" cy="316" r="76" fill="url(#gold)" stroke="#9E6200" stroke-width="3"/>
      <circle cx="400" cy="316" r="60" fill="url(#indigo)"/>
      <text x="400" y="336" text-anchor="middle" font-family="'Noto Sans Devanagari', Georgia, serif" font-size="60" fill="#FFD54F">ॐ</text>
      <text x="400" y="510" text-anchor="middle" font-family="Georgia, serif" font-size="24" fill="#1B1B3A" opacity="0.82">Energised Pendant</text>
    `,
  }),
  'ring': makeSvg({
    label: 'Gemstone Ring',
    inner: `
      ${makeMandalaRings(400, 290, 195)}
      <circle cx="400" cy="312" r="96" fill="none" stroke="url(#gold)" stroke-width="26"/>
      <circle cx="400" cy="312" r="96" fill="none" stroke="#FFF8E1" stroke-opacity="0.45" stroke-width="5"/>
      <polygon points="400,152 448,198 400,248 352,198" fill="url(#teal)" stroke="#FFFFFF" stroke-width="4"/>
      <text x="400" y="510" text-anchor="middle" font-family="Georgia, serif" font-size="24" fill="#1B1B3A" opacity="0.82">Planetary Stone Ring</text>
    `,
  }),
};

for (const [name, content] of Object.entries(coreArt)) {
  fs.writeFileSync(path.join(DEFAULTS_DIR, `${name}.svg`), content);
}

// 3. Hero Banner Slides (16:9 wide SVG illustrations)
const heroSlides = [
  {
    name: 'hero-1',
    bg1: '#1B1B3A',
    bg2: '#2C2654',
    accent: '#FFB300',
    title: 'Vedic Jyotish & Cosmic Clarity',
    inner: `
      <circle cx="960" cy="300" r="240" fill="none" stroke="#FFB300" stroke-opacity="0.28" stroke-width="2"/>
      <circle cx="960" cy="300" r="190" fill="none" stroke="#FFB300" stroke-opacity="0.2" stroke-width="1.5" stroke-dasharray="8 8"/>
      <circle cx="960" cy="300" r="96" fill="#FFB300" fill-opacity="0.12" stroke="#FFB300" stroke-width="2.5"/>
      <text x="960" y="330" text-anchor="middle" font-family="'Noto Sans Devanagari', Georgia, serif" font-size="112" font-weight="700" fill="#FFD54F">ॐ</text>
      <circle cx="720" cy="140" r="3" fill="#FFD54F" opacity="0.7"/>
      <circle cx="820" cy="480" r="4" fill="#4DD0E1" opacity="0.65"/>
      <circle cx="1140" cy="160" r="3.5" fill="#FFD54F" opacity="0.8"/>
      <circle cx="1090" cy="450" r="2.5" fill="#FFFFFF" opacity="0.5"/>
    `,
  },
  {
    name: 'hero-2',
    bg1: '#FFF8EC',
    bg2: '#FFE3B3',
    accent: '#E67E00',
    title: 'Sacred Yagya & Graha Shanti',
    inner: `
      <circle cx="960" cy="310" r="230" fill="#FF9800" fill-opacity="0.09"/>
      <path d="M900 320 C875 245, 920 180, 960 100 C1000 180, 1045 245, 1020 320 Z" fill="url(#gold)"/>
      <path d="M928 320 C916 268, 942 222, 960 165 C978 222, 1004 268, 992 320 Z" fill="#FFFDF5"/>
      <polygon points="810,322 1110,322 1060,395 860,395" fill="#B5651D"/>
      <polygon points="845,395 1075,395 1030,455 890,455" fill="#8C430E"/>
      <rect x="795" y="310" width="330" height="18" rx="6" fill="url(#gold)"/>
    `,
  },
  {
    name: 'hero-3',
    bg1: '#F1FAFB',
    bg2: '#FFF6E5',
    accent: '#00ACC1',
    title: 'Certified Gemstones & Rudraksha',
    inner: `
      <circle cx="960" cy="300" r="215" fill="none" stroke="#00ACC1" stroke-opacity="0.28" stroke-width="2"/>
      <polygon points="960,125 1085,220 1040,425 880,425 835,220" fill="url(#teal)" stroke="#FFFFFF" stroke-width="4"/>
      <polygon points="960,125 1015,235 960,425 905,235" fill="#B2EBF2" opacity="0.5"/>
    `,
  },
];

for (const s of heroSlides) {
  fs.writeFileSync(
    path.join(DEFAULTS_DIR, `${s.name}.svg`),
    makeSvg({ w: 1280, h: 600, bg1: s.bg1, bg2: s.bg2, accent: s.accent, label: s.title, inner: s.inner })
  );
}

// 4. 12 Rashi SVG Cards
const rashis = [
  ['mesh', 'Aries', 'मेष', '♈', '#E53935'],
  ['vrishabh', 'Taurus', 'वृषभ', '♉', '#43A047'],
  ['mithun', 'Gemini', 'मिथुन', '♊', '#00ACC1'],
  ['kark', 'Cancer', 'कर्क', '♋', '#5C6BC0'],
  ['singh', 'Leo', 'सिंह', '♌', '#FF9800'],
  ['kanya', 'Virgo', 'कन्या', '♍', '#26A69A'],
  ['tula', 'Libra', 'तुला', '♎', '#AB47BC'],
  ['vrishchik', 'Scorpio', 'वृश्चिक', '♏', '#C62828'],
  ['dhanu', 'Sagittarius', 'धनु', '♐', '#FFB300'],
  ['makar', 'Capricorn', 'मकर', '♑', '#3949AB'],
  ['kumbh', 'Aquarius', 'कुंभ', '♒', '#00838F'],
  ['meen', 'Pisces', 'मीन', '♓', '#7E57C2'],
];

for (const [slug, en, hi, sym, color] of rashis) {
  fs.writeFileSync(
    path.join(DEFAULTS_DIR, `rashi-${slug}.svg`),
    makeSvg({
      w: 400,
      h: 400,
      bg1: '#FFFFFF',
      bg2: '#FFF6E6',
      accent: color,
      label: `${en} ${hi}`,
      inner: `
        <circle cx="200" cy="182" r="96" fill="${color}" fill-opacity="0.12" stroke="${color}" stroke-width="2.5"/>
        <circle cx="200" cy="182" r="80" fill="none" stroke="${color}" stroke-opacity="0.35" stroke-width="1" stroke-dasharray="4 5"/>
        <text x="200" y="210" text-anchor="middle" font-size="82" fill="${color}">${sym}</text>
        <text x="200" y="324" text-anchor="middle" font-family="Georgia, serif" font-size="28" font-weight="700" fill="#1B1B3A">${en}</text>
        <text x="200" y="356" text-anchor="middle" font-family="'Noto Sans Devanagari', sans-serif" font-size="22" fill="${color}">${hi}</text>
      `,
    })
  );
}

// 5. Pure-Node PNG Generator for PWA icons (192x192, 512x512, maskable 512x512, 180x180 apple-touch-icon)
function crc32(buf) {
  let crc = -1;
  for (let i = 0; i < buf.length; i++) {
    crc ^= buf[i];
    for (let j = 0; j < 8; j++) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
  }
  return (crc ^ -1) >>> 0;
}

function pngChunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii');
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function createIconPng(size, maskable = false) {
  const raw = Buffer.alloc(size * (size * 4 + 1));
  const cx = size / 2;
  const cy = size / 2;
  const rOuter = maskable ? size * 0.34 : size * 0.42;
  const rRing = maskable ? size * 0.31 : size * 0.38;
  const rInner = maskable ? size * 0.16 : size * 0.2;

  for (let y = 0; y < size; y++) {
    const rowStart = y * (size * 4 + 1);
    raw[rowStart] = 0; // filter none
    for (let x = 0; x < size; x++) {
      const idx = rowStart + 1 + x * 4;
      const dx = x - cx;
      const dy = y - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const ang = Math.atan2(dy, dx);

      // Deep indigo background (#1B1B3A) with subtle saffron corner glow
      let r = 27, g = 27, b = 58, a = 255;

      // Rounded rect corners for non-maskable
      if (!maskable) {
        const corner = size * 0.2;
        const qx = Math.max(Math.abs(dx) - (cx - corner), 0);
        const qy = Math.max(Math.abs(dy) - (cy - corner), 0);
        if (Math.sqrt(qx * qx + qy * qy) > corner) {
          a = 0;
        }
      }

      // Soft radial aura
      if (dist < rOuter * 1.15) {
        const t = Math.max(0, 1 - dist / (rOuter * 1.15));
        r = Math.min(255, Math.round(r + t * 55));
        g = Math.min(255, Math.round(g + t * 35));
        b = Math.min(255, Math.round(b + t * 10));
      }

      // Outer gold ring
      if (Math.abs(dist - rOuter) <= Math.max(2, size * 0.018)) {
        r = 255; g = 179; b = 0;
      }

      // 8 solar rays between inner and ring
      const rayWave = Math.abs(Math.cos(ang * 4));
      if (dist > rInner * 1.18 && dist < rRing && rayWave > 0.92) {
        r = 255; g = 152; b = 0;
      }

      // Inner saffron disc
      if (dist < rInner) {
        r = 255; g = 152; b = 0;
        if (dist < rInner * 0.62) {
          r = 255; g = 224; b = 130;
        }
        if (dist < rInner * 0.28) {
          r = 27; g = 27; b = 58;
        }
      }

      // Bottom teal bindu accent
      const bx = x - cx;
      const by = y - (cy + rOuter * 0.62);
      if (Math.sqrt(bx * bx + by * by) < size * 0.032) {
        r = 0; g = 172; b = 193;
      }

      raw[idx] = r;
      raw[idx + 1] = g;
      raw[idx + 2] = b;
      raw[idx + 3] = a;
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([
    signature,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', zlib.deflateSync(raw, { level: 6 })),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

fs.writeFileSync(path.join(PUBLIC_DIR, 'pwa-192x192.png'), createIconPng(192, false));
fs.writeFileSync(path.join(PUBLIC_DIR, 'pwa-512x512.png'), createIconPng(512, false));
fs.writeFileSync(path.join(PUBLIC_DIR, 'pwa-maskable-512x512.png'), createIconPng(512, true));
fs.writeFileSync(path.join(PUBLIC_DIR, 'apple-touch-icon.png'), createIconPng(180, true));

console.log('Generated default SVG artwork and PWA PNG icons successfully.');

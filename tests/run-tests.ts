import assert from 'node:assert/strict';
import { en } from '../src/i18n/en.js';
import { hi } from '../src/i18n/hi.js';
import { hinglish } from '../src/i18n/hinglish.js';
import {
  calculateKundali,
  calculateKundaliMilan,
  calculateNumerology,
  calculatePanchang,
  calculateVastu,
  getLahiriAyanamsa,
} from '../server/astrology.js';
import { hashPassword, verifyAdminLogin, verifyPasswordHash } from '../server/auth.js';
import { sanitizeUploadFilename } from '../server/storage.js';

let passed = 0;
function test(name: string, fn: () => void) {
  fn();
  console.log(`PASS: ${name}`);
  passed++;
}

// 1. i18n dictionary key parity
test('All three i18n dictionaries have identical keys', () => {
  const enKeys = Object.keys(en).sort();
  const hiKeys = Object.keys(hi).sort();
  const hingKeys = Object.keys(hinglish).sort();
  assert.deepEqual(hiKeys, enKeys, 'Hindi dictionary keys mismatch English');
  assert.deepEqual(hingKeys, enKeys, 'Hinglish dictionary keys mismatch English');
});

// 2. Lahiri Ayanamsa reference check (J2000.0 ~ 23.857 deg)
test('Lahiri ayanamsa near J2000.0 is ~23.86°', () => {
  const a = getLahiriAyanamsa(new Date('2000-01-01T12:00:00Z'));
  assert.ok(a > 23.8 && a < 23.92, `Unexpected ayanamsa: ${a}`);
});

// 3. Known Kundali calculation check (New Delhi)
test('Janam Kundali computes 9 planets, valid Lagna, and Vimshottari Dasha', () => {
  const k = calculateKundali({
    name: 'Test',
    date: '1995-05-15',
    time: '10:30',
    timezoneOffsetMinutes: 330,
    lat: 28.6139,
    lon: 77.209,
    city: 'New Delhi',
  });
  assert.equal(k.planets.length, 9);
  assert.ok(k.lagna.rashiIndex >= 0 && k.lagna.rashiIndex <= 11);
  assert.equal(k.dashas.length, 9);
  const rahu = k.planets.find((p) => p.name === 'Rahu')!;
  const ketu = k.planets.find((p) => p.name === 'Ketu')!;
  const diff = Math.abs(((ketu.longitude - rahu.longitude + 360) % 360) - 180);
  assert.ok(diff < 0.01, `Rahu-Ketu must be 180° apart, got ${diff}`);
});

// 4. Known Panchang date check (2025-01-14 Makar Sankranti Sun enters Capricorn)
test('Panchang calculates valid timings and Sun in Sagittarius/Capricorn around Jan 14', () => {
  const p = calculatePanchang('2025-01-14', 28.6139, 77.209, 330, 'New Delhi');
  assert.ok([8, 9].includes(p.sunRashi.index), `Expected Sun near Dhanu/Makar, got ${p.sunRashi.en}`);
  assert.match(p.sunrise, /^\d{2}:\d{2}$/);
  assert.match(p.sunset, /^\d{2}:\d{2}$/);
  assert.match(p.rahuKaal.start, /^\d{2}:\d{2}$/);
});

// 5. Ashtakoota 36 Guna scoring bounds & exact sum
test('Kundali Milan sums all 8 kootas to totalScore within 0..36', () => {
  const m = calculateKundaliMilan(
    { date: '1994-03-20', time: '09:15', lat: 28.6139, lon: 77.209, timezoneOffsetMinutes: 330 },
    { date: '1996-08-12', time: '14:40', lat: 26.9124, lon: 75.7873, timezoneOffsetMinutes: 330 }
  );
  assert.equal(m.kootas.length, 8);
  assert.equal(m.maxScore, 36);
  const sum = Number(m.kootas.reduce((acc, x) => acc + x.score, 0).toFixed(1));
  assert.equal(m.totalScore, sum);
  assert.ok(m.totalScore >= 0 && m.totalScore <= 36);
});

// 6. Numerology & Vastu smoke checks
test('Numerology and Vastu produce valid outputs', () => {
  const n = calculateNumerology({ name: 'Naman', dob: '1995-05-15', businessName: 'Naman Astro', system: 'chaldean' });
  assert.equal(n.mulank, 6); // 1+5 = 6
  assert.ok(n.businessAnalysis && n.businessAnalysis.suggestions.length >= 3);

  const v = calculateVastu({ propertyType: 'home', entrance: 'E', rooms: { kitchen: 'SE', poojaRoom: 'NE' } });
  assert.ok(v.score >= 25 && v.score <= 98);
});

// 7. Admin auth & storage filename validation
test('Admin login rejects arbitrary passwords and verifies scrypt hashes', () => {
  const emptyCfg = { envPassword: '', envPasswordHash: '' };
  assert.equal(verifyAdminLogin('', emptyCfg), false);
  assert.equal(verifyAdminLogin('random-password-1234', emptyCfg), false);
  assert.equal(verifyAdminLogin('123456789012', emptyCfg), false);

  const customHash = hashPassword('StrongCustomPass#2026');
  assert.equal(verifyPasswordHash('StrongCustomPass#2026', customHash), true);
  assert.equal(verifyPasswordHash('WrongPass#2026', customHash), false);
  assert.equal(verifyAdminLogin('StrongCustomPass#2026', { envPassword: '', envPasswordHash: customHash }), true);
  assert.equal(verifyAdminLogin('WrongPass#2026', { envPassword: '', envPasswordHash: customHash }), false);
});

test('Storage filename sanitizer blocks traversal and non-image extensions', () => {
  assert.equal(sanitizeUploadFilename('photo-123.png'), 'photo-123.png');
  assert.equal(sanitizeUploadFilename('banner.webp'), 'banner.webp');
  assert.equal(sanitizeUploadFilename('../secret.png'), 'secret.png');
  assert.equal(sanitizeUploadFilename('.gitkeep'), null);
  assert.equal(sanitizeUploadFilename('shell.sh'), null);
  assert.equal(sanitizeUploadFilename('bad name.png'), null);
});

console.log(`\nAll ${passed} unit tests passed.`);

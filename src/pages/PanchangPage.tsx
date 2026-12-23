import React, { useEffect, useState } from 'react';
import { Clock, Moon, Sun } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PageBanner } from '../components/Layout';
import { CityPicker } from '../components/CityPicker';
import { apiFetch } from '../lib/api';

interface PanchangData {
  date: string;
  city: string;
  vara: { en: string; hi: string; lord: string };
  tithi: { name: string; paksha: string; progressPct: number };
  nakshatra: { name: string; hi: string; pada: number; lord: string };
  yoga: { name: string };
  karana: { name: string };
  sunRashi: { en: string; hi: string };
  moonRashi: { en: string; hi: string };
  sunrise: string;
  sunset: string;
  moonrise: string;
  rahuKaal: { start: string; end: string; startMin: number; endMin: number };
  gulikaKaal: { start: string; end: string };
  yamaganda: { start: string; end: string };
  abhijitMuhurta: { start: string; end: string };
  ayanamsa: number;
}

export const PanchangPage: React.FC = () => {
  const { t, loc } = useApp();
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [city, setCity] = useState({ name: 'New Delhi', lat: 28.6139, lon: 77.209, tz: 330 });
  const [data, setData] = useState<PanchangData | null>(null);
  const [loading, setLoading] = useState(true);
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({
      date,
      lat: String(city.lat),
      lon: String(city.lon),
      tz: String(city.tz),
      city: city.name,
    });
    apiFetch<{ panchang: PanchangData }>(`/api/panchang?${params.toString()}`)
      .then((res) => setData(res.panchang))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [date, city]);

  // Compute Rahu Kaal progress bar percentage using current IST/city clock
  const localNow = new Date(now.getTime() + (city.tz + now.getTimezoneOffset()) * 60000);
  const nowMin = localNow.getHours() * 60 + localNow.getMinutes();
  let rahuPct = 0;
  let rahuActive = false;
  if (data) {
    const { startMin, endMin } = data.rahuKaal;
    if (nowMin >= startMin && nowMin <= endMin) {
      rahuActive = true;
      rahuPct = Math.min(100, Math.round(((nowMin - startMin) / Math.max(1, endMin - startMin)) * 100));
    } else if (nowMin > endMin) {
      rahuPct = 100;
    }
  }

  return (
    <div>
      <PageBanner imageKey="banner_panchang" fallbackImg="/defaults/kalash.svg" title={t('panchangTitle')} subtitle={t('panchangSubtitle')} />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="rounded-2xl frosted-card p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
          <div>
            <label className="block text-xs font-medium text-[#4A4A6A] mb-1.5">{t('labelCity')}</label>
            <CityPicker
              value={city.name}
              onSelect={(c) => setCity({ name: c.name, lat: c.lat, lon: c.lon, tz: c.tzOffsetMinutes })}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#4A4A6A] mb-1.5">{t('labelPreferredDate')}</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full h-11 px-3 rounded-xl bg-white border border-[rgba(255,179,0,0.4)] text-sm tabular-nums"
            />
          </div>
          <div className="h-11 rounded-xl bg-[#1B1B3A] text-[#FFD54F] flex items-center justify-center gap-2 font-mono-num text-sm font-semibold">
            <Clock className="w-4 h-4" />
            {localNow.toTimeString().slice(0, 8)}
          </div>
        </div>

        {loading || !data ? (
          <div className="h-64 rounded-2xl bg-[#FFF3D6]/70 animate-pulse" />
        ) : (
          <>
            {/* Main 5 Angas */}
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
              {[
                ['Vara', loc(data.vara.en, data.vara.hi)],
                ['Tithi', `${data.tithi.paksha.split(' ')[0]} ${data.tithi.name}`],
                ['Nakshatra', `${loc(data.nakshatra.name, data.nakshatra.hi)} (Pada ${data.nakshatra.pada})`],
                ['Yoga', data.yoga.name],
                ['Karana', data.karana.name],
              ].map(([k, v]) => (
                <div key={k} className="rounded-2xl frosted-card p-4">
                  <div className="text-xs text-[#6F6F8C] font-medium">{k}</div>
                  <div className="mt-1 text-sm sm:text-base font-bold text-[#1B1B3A]">{v}</div>
                </div>
              ))}
            </div>

            {/* Sun/Moon timings */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-2xl frosted-card p-5 flex items-center gap-3.5">
                <Sun className="w-7 h-7 text-[#FF9800] shrink-0" />
                <div>
                  <div className="text-xs text-[#6F6F8C]">Sunrise / Sunset</div>
                  <div className="text-base font-bold text-[#1B1B3A] tabular-nums">{data.sunrise} / {data.sunset}</div>
                </div>
              </div>
              <div className="rounded-2xl frosted-card p-5 flex items-center gap-3.5">
                <Moon className="w-7 h-7 text-[#00ACC1] shrink-0" />
                <div>
                  <div className="text-xs text-[#6F6F8C]">Moonrise</div>
                  <div className="text-base font-bold text-[#1B1B3A] tabular-nums">{data.moonrise}</div>
                </div>
              </div>
              <div className="rounded-2xl frosted-card p-5">
                <div className="text-xs text-[#6F6F8C]">Sun / Moon Rashi</div>
                <div className="text-base font-bold text-[#1B1B3A]">
                  {loc(data.sunRashi.en, data.sunRashi.hi)} / {loc(data.moonRashi.en, data.moonRashi.hi)}
                </div>
              </div>
            </div>

            {/* Rahu Kaal Progress Bar */}
            <div className="rounded-2xl frosted-card p-6 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-2xl font-bold text-[#1B1B3A]">
                  Rahu Kaal: <span className="tabular-nums text-[#C62828]">{data.rahuKaal.start} – {data.rahuKaal.end}</span>
                </h2>
                <span className="text-xs font-medium text-[#4A4A6A]">
                  {rahuActive ? `In progress (${rahuPct}%)` : nowMin < data.rahuKaal.startMin ? 'Upcoming today' : 'Completed for today'}
                </span>
              </div>
              <div className="w-full h-3 rounded-full bg-[#FFF3D6] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#FF9800] to-[#C62828] transition-all duration-500"
                  style={{ width: `${rahuPct}%` }}
                />
              </div>
              <div className="pt-2 grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm tabular-nums">
                <div className="rounded-xl bg-[#E8F8F5] px-4 py-3">
                  <div className="text-xs text-[#00695C] font-medium">Abhijit Muhurta</div>
                  <div className="font-bold text-[#1B1B3A] mt-0.5">{data.abhijitMuhurta.start} – {data.abhijitMuhurta.end}</div>
                </div>
                <div className="rounded-xl bg-[#FFF8EC] px-4 py-3">
                  <div className="text-xs text-[#8C5B00] font-medium">Gulika Kaal</div>
                  <div className="font-bold text-[#1B1B3A] mt-0.5">{data.gulikaKaal.start} – {data.gulikaKaal.end}</div>
                </div>
                <div className="rounded-xl bg-[#FFF8EC] px-4 py-3">
                  <div className="text-xs text-[#8C5B00] font-medium">Yamaganda</div>
                  <div className="font-bold text-[#1B1B3A] mt-0.5">{data.yamaganda.start} – {data.yamaganda.end}</div>
                </div>
              </div>
              <div className="text-xs text-[#6F6F8C] tabular-nums">Lahiri Ayanamsa: {data.ayanamsa}° · {data.city}</div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

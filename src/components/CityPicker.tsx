import React, { useEffect, useState } from 'react';
import { MapPin, Search } from 'lucide-react';
import { apiFetch } from '../lib/api';
import type { CityResult } from '../lib/types';

interface CityPickerProps {
  value: string;
  onSelect: (city: CityResult) => void;
  placeholder?: string;
}

export const CityPicker: React.FC<CityPickerProps> = ({ value, onSelect, placeholder = 'Search city (e.g. Delhi, Mumbai, Varanasi)' }) => {
  const [query, setQuery] = useState(value);
  const [results, setResults] = useState<CityResult[]>([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setQuery(value);
  }, [value]);

  useEffect(() => {
    if (!open || query.trim().length < 2) {
      setResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await apiFetch<{ results: CityResult[] }>(`/api/geocode?q=${encodeURIComponent(query.trim())}`);
        setResults(res.results || []);
      } catch {
        setResults([]);
      }
    }, 280);
    return () => clearTimeout(timer);
  }, [query, open]);

  return (
    <div className="relative">
      <div className="relative">
        <Search className="w-4 h-4 text-[#6F6F8C] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={query}
          placeholder={placeholder}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 180)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          className="w-full h-11 pl-9 pr-3 rounded-xl bg-white border border-[rgba(255,179,0,0.4)] text-sm text-[#1B1B3A] focus:border-[#FF9800] focus:outline-none"
        />
      </div>
      {open && results.length > 0 && (
        <div className="absolute z-30 mt-1 w-full rounded-xl bg-white border border-[rgba(255,179,0,0.45)] shadow-lg overflow-hidden">
          {results.map((c, idx) => (
            <button
              key={`${c.label}-${idx}`}
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                setQuery(c.label);
                setOpen(false);
                onSelect(c);
              }}
              className="w-full flex items-center gap-2 px-3 py-2.5 text-left text-sm text-[#1B1B3A] hover:bg-[#FFF8EC] transition-colors border-b border-[rgba(27,27,58,0.06)] last:border-b-0"
            >
              <MapPin className="w-4 h-4 text-[#FF9800] shrink-0" />
              <span className="truncate">{c.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

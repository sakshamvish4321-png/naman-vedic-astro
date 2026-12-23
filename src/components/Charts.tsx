import React from 'react';

interface PlanetShort {
  name: string;
  rashiIndex: number;
  house: number;
  retrograde?: boolean;
}

const ABBR: Record<string, string> = {
  Sun: 'Su', Moon: 'Mo', Mars: 'Ma', Mercury: 'Me', Jupiter: 'Ju',
  Venus: 'Ve', Saturn: 'Sa', Rahu: 'Ra', Ketu: 'Ke', Ascendant: 'La',
};

const RASHI_SHORT = ['Ar', 'Ta', 'Ge', 'Cn', 'Le', 'Vi', 'Li', 'Sc', 'Sg', 'Cp', 'Aq', 'Pi'];

export const NorthIndianChart: React.FC<{ lagnaRashiIndex: number; planets: PlanetShort[] }> = ({
  lagnaRashiIndex,
  planets,
}) => {
  const byHouse: Record<number, string[]> = {};
  for (let h = 1; h <= 12; h++) byHouse[h] = [];
  for (const p of planets) {
    byHouse[p.house]?.push(`${ABBR[p.name] || p.name.slice(0, 2)}${p.retrograde && p.name !== 'Rahu' && p.name !== 'Ketu' ? '*' : ''}`);
  }

  // Approximate centers for each of the 12 houses in a 320x320 North Indian diamond chart
  const housePos: Record<number, { x: number; y: number; rx: number; ry: number }> = {
    1: { x: 160, y: 82, rx: 160, ry: 118 },
    2: { x: 84, y: 36, rx: 84, ry: 58 },
    3: { x: 38, y: 84, rx: 60, ry: 84 },
    4: { x: 82, y: 160, rx: 118, ry: 160 },
    5: { x: 38, y: 236, rx: 60, ry: 236 },
    6: { x: 84, y: 282, rx: 84, ry: 262 },
    7: { x: 160, y: 238, rx: 160, ry: 202 },
    8: { x: 236, y: 282, rx: 236, ry: 262 },
    9: { x: 282, y: 236, rx: 260, ry: 236 },
    10: { x: 238, y: 160, rx: 202, ry: 160 },
    11: { x: 282, y: 84, rx: 260, ry: 84 },
    12: { x: 236, y: 36, rx: 236, ry: 58 },
  };

  return (
    <svg viewBox="0 0 320 320" className="w-full max-w-[340px] mx-auto bg-[#FFFDF8] rounded-xl border border-[#FFB300]">
      <rect x="6" y="6" width="308" height="308" fill="none" stroke="#C77800" strokeWidth="2" />
      <line x1="6" y1="6" x2="314" y2="314" stroke="#FFB300" strokeWidth="1.5" />
      <line x1="314" y1="6" x2="6" y2="314" stroke="#FFB300" strokeWidth="1.5" />
      <polygon points="160,6 314,160 160,314 6,160" fill="none" stroke="#C77800" strokeWidth="1.8" />
      {Object.entries(housePos).map(([hStr, pos]) => {
        const h = Number(hStr);
        const rashiNum = ((lagnaRashiIndex + h - 1) % 12) + 1;
        const list = byHouse[h] || [];
        return (
          <g key={h}>
            <text x={pos.rx} y={pos.ry} textAnchor="middle" fontSize="10" fill="#B26A00" fontWeight="600">
              {rashiNum}
            </text>
            <text x={pos.x} y={pos.y} textAnchor="middle" fontSize="11.5" fill="#1B1B3A" fontWeight="700">
              {h === 1 ? `La ${list.slice(0, 2).join(' ')}` : list.slice(0, 2).join(' ')}
            </text>
            {list.length > 2 && (
              <text x={pos.x} y={pos.y + 13} textAnchor="middle" fontSize="10.5" fill="#1B1B3A" fontWeight="600">
                {list.slice(2).join(' ')}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
};

export const SouthIndianChart: React.FC<{ lagnaRashiIndex: number; planets: PlanetShort[] }> = ({
  lagnaRashiIndex,
  planets,
}) => {
  const byRashi: Record<number, string[]> = {};
  for (let i = 0; i < 12; i++) byRashi[i] = [];
  byRashi[lagnaRashiIndex].push('La');
  for (const p of planets) byRashi[p.rashiIndex]?.push(ABBR[p.name] || p.name.slice(0, 2));

  // South Indian fixed sign grid coordinates (col, row)
  const cells: Array<[number, number, number]> = [
    [11, 0, 0], [0, 1, 0], [1, 2, 0], [2, 3, 0],
    [10, 0, 1], [3, 3, 1],
    [9, 0, 2], [4, 3, 2],
    [8, 0, 3], [7, 1, 3], [6, 2, 3], [5, 3, 3],
  ];

  return (
    <svg viewBox="0 0 320 320" className="w-full max-w-[340px] mx-auto bg-[#FFFDF8] rounded-xl border border-[#FFB300]">
      <rect x="6" y="6" width="308" height="308" fill="none" stroke="#C77800" strokeWidth="2" />
      <rect x="83" y="83" width="154" height="154" fill="#FFF8EC" stroke="#FFB300" strokeWidth="1.5" />
      <text x="160" y="156" textAnchor="middle" fontSize="14" fontWeight="700" fill="#1B1B3A">Rashi Chart</text>
      <text x="160" y="176" textAnchor="middle" fontSize="11" fill="#C77800">South Indian</text>
      {cells.map(([rIdx, col, row]) => {
        const x = 6 + col * 77;
        const y = 6 + row * 77;
        const list = byRashi[rIdx];
        const isLagna = rIdx === lagnaRashiIndex;
        return (
          <g key={rIdx}>
            <rect
              x={x}
              y={y}
              width="77"
              height="77"
              fill={isLagna ? '#FFF3D6' : 'none'}
              stroke="#FFB300"
              strokeWidth="1.2"
            />
            <text x={x + 6} y={y + 15} fontSize="9.5" fill="#B26A00" fontWeight="600">
              {RASHI_SHORT[rIdx]}
            </text>
            <text x={x + 38} y={y + 42} textAnchor="middle" fontSize="11" fill="#1B1B3A" fontWeight="700">
              {list.slice(0, 3).join(' ')}
            </text>
            {list.length > 3 && (
              <text x={x + 38} y={y + 57} textAnchor="middle" fontSize="10.5" fill="#1B1B3A" fontWeight="600">
                {list.slice(3).join(' ')}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
};

export const VastuCompass: React.FC<{
  zoneStatus: Record<string, 'good' | 'neutral' | 'attention'>;
}> = ({ zoneStatus }) => {
  const dirs: Array<{ k: string; deg: number }> = [
    { k: 'N', deg: -90 }, { k: 'NE', deg: -45 }, { k: 'E', deg: 0 }, { k: 'SE', deg: 45 },
    { k: 'S', deg: 90 }, { k: 'SW', deg: 135 }, { k: 'W', deg: 180 }, { k: 'NW', deg: 225 },
  ];
  const colorFor = (st: string) =>
    st === 'good' ? '#00ACC1' : st === 'attention' ? '#E65100' : '#FFB300';

  return (
    <svg viewBox="0 0 320 320" className="w-full max-w-[320px] mx-auto">
      <circle cx="160" cy="160" r="142" fill="#FFFDF8" stroke="rgba(255,179,0,0.6)" strokeWidth="2" />
      <circle cx="160" cy="160" r="88" fill="none" stroke="rgba(27,27,58,0.12)" strokeDasharray="4 5" />
      {dirs.map((d) => {
        const startRad = ((d.deg - 22.5) * Math.PI) / 180;
        const endRad = ((d.deg + 22.5) * Math.PI) / 180;
        const x1 = 160 + Math.cos(startRad) * 134;
        const y1 = 160 + Math.sin(startRad) * 134;
        const x2 = 160 + Math.cos(endRad) * 134;
        const y2 = 160 + Math.sin(endRad) * 134;
        const midRad = (d.deg * Math.PI) / 180;
        const tx = 160 + Math.cos(midRad) * 108;
        const ty = 160 + Math.sin(midRad) * 108;
        const st = zoneStatus[d.k] || 'neutral';
        return (
          <g key={d.k}>
            <path
              d={`M160,160 L${x1.toFixed(1)},${y1.toFixed(1)} A134,134 0 0,1 ${x2.toFixed(1)},${y2.toFixed(1)} Z`}
              fill={colorFor(st)}
              fillOpacity={st === 'good' ? 0.22 : st === 'attention' ? 0.28 : 0.14}
              stroke="#FFFFFF"
              strokeWidth="2"
            />
            <text x={tx} y={ty + 5} textAnchor="middle" fontSize="13" fontWeight="700" fill="#1B1B3A">
              {d.k}
            </text>
          </g>
        );
      })}
      <circle cx="160" cy="160" r="34" fill="#1B1B3A" />
      <text x="160" y="165" textAnchor="middle" fontSize="11" fontWeight="600" fill="#FFD54F">Vastu</text>
    </svg>
  );
};

export const ScoreGauge: React.FC<{ score: number; max?: number; label: string }> = ({
  score,
  max = 36,
  label,
}) => {
  const pct = Math.max(0, Math.min(1, score / max));
  const r = 64;
  const circ = 2 * Math.PI * r;
  const strokeDashoffset = circ * (1 - pct * 0.75);
  const strokeColor = pct >= 0.75 ? '#00ACC1' : pct >= 0.5 ? '#FF9800' : '#D32F2F';

  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 180 160" className="w-44 h-40">
        <circle
          cx="90"
          cy="90"
          r={r}
          fill="none"
          stroke="rgba(27,27,58,0.1)"
          strokeWidth="14"
          strokeDasharray={`${circ * 0.75} ${circ}`}
          strokeLinecap="round"
          transform="rotate(135 90 90)"
        />
        <circle
          cx="90"
          cy="90"
          r={r}
          fill="none"
          stroke={strokeColor}
          strokeWidth="14"
          strokeDasharray={circ}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          transform="rotate(135 90 90)"
          style={{ transition: 'stroke-dashoffset 500ms ease' }}
        />
        <text x="90" y="88" textAnchor="middle" fontSize="30" fontWeight="700" fill="#1B1B3A" className="tabular-nums">
          {score}
        </text>
        <text x="90" y="109" textAnchor="middle" fontSize="12" fill="#6F6F8C">
          / {max}
        </text>
      </svg>
      <div className="text-sm font-semibold text-[#1B1B3A] -mt-3">{label}</div>
    </div>
  );
};

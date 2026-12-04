"use client";

import { bnDigits, useLang } from "@/lib/i18n";

/** সরল SVG লাইন চার্ট — বিস্তারিত পেজের জন্য (হোমপেজে কোনো গ্রাফ নেই) */
export default function PriceChart({
  series,
}: {
  series: Array<{ year: number; value: number }>;
}) {
  const { lang } = useLang();
  if (series.length < 2) return null;
  const W = 720;
  const H = 220;
  const PAD = 34;
  const values = series.map((s) => s.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const x = (i: number) => PAD + (i * (W - PAD * 2)) / (series.length - 1);
  const y = (v: number) => H - PAD - ((v - min) / span) * (H - PAD * 2);
  const path = series.map((s, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)},${y(s.value).toFixed(1)}`).join(" ");

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="দামের লাইন চার্ট">
      <line x1={PAD} y1={H - PAD} x2={W - PAD} y2={H - PAD} stroke="#D8E4DA" />
      <path d={path} fill="none" stroke="#145C42" strokeWidth="2.5" />
      {series.map((s, i) => (
        <g key={s.year}>
          <circle cx={x(i)} cy={y(s.value)} r="4" fill="#145C42" />
          <text x={x(i)} y={y(s.value) - 10} textAnchor="middle" fontSize="12" fill="#26312B" fontWeight="600">
            {bnDigits(s.value, lang)}
          </text>
          <text x={x(i)} y={H - PAD + 18} textAnchor="middle" fontSize="11" fill="#6B7A70">
            {bnDigits(s.year, lang)}
          </text>
        </g>
      ))}
    </svg>
  );
}

// Decorative rotating zodiac wheel with the twelve rashi names (original SVG).
import { RASHI_BN } from "@/lib/astro/constants";

const GLYPH = ["♈", "♉", "♊", "♋", "♌", "♍", "♎", "♏", "♐", "♑", "♒", "♓"];

export default function ZodiacWheel({ size = 260 }: { size?: number }) {
  const c = 100;
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" aria-hidden className="zodiac-spin">
      <defs>
        <radialGradient id="zwg" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fde68a" stopOpacity="0.9" />
          <stop offset="60%" stopColor="#f59e0b" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#7f1d1d" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx={c} cy={c} r="98" fill="url(#zwg)" />
      <circle cx={c} cy={c} r="94" fill="none" stroke="#fde68a" strokeWidth="1.2" />
      <circle cx={c} cy={c} r="66" fill="none" stroke="#fde68a" strokeWidth="0.8" />
      <circle cx={c} cy={c} r="40" fill="none" stroke="#fde68a" strokeWidth="0.6" strokeDasharray="2 3" />
      {RASHI_BN.map((name, i) => {
        const a = ((i * 30 - 90) * Math.PI) / 180;
        const a2 = ((i * 30 - 75) * Math.PI) / 180;
        return (
          <g key={i}>
            <line x1={c + 66 * Math.cos(a)} y1={c + 66 * Math.sin(a)} x2={c + 94 * Math.cos(a)} y2={c + 94 * Math.sin(a)} stroke="#fde68a" strokeWidth="0.8" />
            <text x={c + 84 * Math.cos(a2)} y={c + 84 * Math.sin(a2)} textAnchor="middle" dominantBaseline="middle" fontSize="11" fill="#fff7d6">
              {GLYPH[i] + "\uFE0E"}
            </text>
            <text x={c + 74 * Math.cos(a2)} y={c + 74 * Math.sin(a2)} textAnchor="middle" dominantBaseline="middle" fontSize="6.5" fill="#fde68a">
              {name}
            </text>
          </g>
        );
      })}
      <text x={c} y={c + 2} textAnchor="middle" dominantBaseline="middle" fontSize="30" fill="#fff7d6" fontWeight="700">ॐ</text>
    </svg>
  );
}

// Bengali / East-Indian style chart: signs are fixed (মেষ top-centre, running
// anticlockwise); corner squares are split diagonally into two signs. The
// lagna sign is shaded and marked "ল".
import type { ChartItem } from "./NorthChart";

const S = 300;
const T = S / 3;

// Per sign: label anchor x, y and labels per line.
const SIGN_POS: [number, number, number][] = [
  [150, 50, 3], // মেষ
  [68, 30, 2], // বৃষ
  [30, 68, 1], // মিথুন
  [50, 150, 3], // কর্কট
  [30, 232, 1], // সিংহ
  [68, 270, 2], // কন্যা
  [150, 250, 3], // তুলা
  [232, 270, 2], // বৃশ্চিক
  [270, 232, 1], // ধনু
  [250, 150, 3], // মকর
  [270, 68, 1], // কুম্ভ
  [232, 30, 2], // মীন
];

// Polygons used to shade the lagna sign.
const SIGN_POLY: string[] = [
  `${T},0 ${2 * T},0 ${2 * T},${T} ${T},${T}`,
  `0,0 ${T},0 ${T},${T}`,
  `0,0 0,${T} ${T},${T}`,
  `0,${T} ${T},${T} ${T},${2 * T} 0,${2 * T}`,
  `0,${2 * T} 0,${S} ${T},${2 * T}`,
  `0,${S} ${T},${S} ${T},${2 * T}`,
  `${T},${2 * T} ${2 * T},${2 * T} ${2 * T},${S} ${T},${S}`,
  `${2 * T},${S} ${S},${S} ${2 * T},${2 * T}`,
  `${S},${2 * T} ${S},${S} ${2 * T},${2 * T}`,
  `${2 * T},${T} ${S},${T} ${S},${2 * T} ${2 * T},${2 * T}`,
  `${S},0 ${S},${T} ${2 * T},${T}`,
  `${2 * T},0 ${S},0 ${2 * T},${T}`,
];

export default function EastChart({
  lagnaSign,
  items,
  centerText,
  color = "#9b1c1c",
}: {
  lagnaSign: number;
  items: ChartItem[];
  centerText?: string[];
  color?: string;
}) {
  const bySign: ChartItem[][] = Array.from({ length: 12 }, () => []);
  for (const it of items) bySign[it.sign].push(it);
  return (
    <svg viewBox={`0 0 ${S} ${S}`} className="h-full w-full" role="img" aria-label="কুণ্ডলী">
      <rect x="1" y="1" width={S - 2} height={S - 2} fill="#fffdf5" />
      <polygon points={SIGN_POLY[lagnaSign]} fill="#fde7c2" />
      <g stroke={color} strokeWidth="1.6" fill="none">
        <rect x="1" y="1" width={S - 2} height={S - 2} strokeWidth="2.5" />
        <line x1={T} y1="0" x2={T} y2={S} />
        <line x1={2 * T} y1="0" x2={2 * T} y2={S} />
        <line x1="0" y1={T} x2={S} y2={T} />
        <line x1="0" y1={2 * T} x2={S} y2={2 * T} />
        <line x1="0" y1="0" x2={T} y2={T} />
        <line x1={S} y1="0" x2={2 * T} y2={T} />
        <line x1="0" y1={S} x2={T} y2={2 * T} />
        <line x1={S} y1={S} x2={2 * T} y2={2 * T} />
      </g>
      <rect x={T} y={T} width={T} height={T} fill="#fff7e6" />
      {(centerText ?? []).map((t, i, arr) => (
        <text
          key={i}
          x={S / 2}
          y={S / 2 + (i - (arr.length - 1) / 2) * 16}
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize={i === 0 ? 13 : 11}
          fontWeight={i === 0 ? 700 : 400}
          fill={i === 0 ? color : "#6b4b0d"}
        >
          {t}
        </text>
      ))}
      {SIGN_POS.map(([x, y, perLine], sign) => {
        const list = bySign[sign];
        const lines: ChartItem[][] = [];
        for (let i = 0; i < list.length; i += perLine) lines.push(list.slice(i, i + perLine));
        const lh = lines.length > 3 ? 12 : 14;
        const y0 = y - ((lines.length - 1) * lh) / 2;
        return (
          <g key={sign}>
            {lines.map((ln, i) => (
              <text
                key={i}
                x={x}
                y={y0 + i * lh}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize={perLine === 1 ? 11.5 : 12.5}
                fontWeight="700"
              >
                {ln.map((it, k) => (
                  <tspan key={k} fill={it.label === "ল" ? color : "#1f2937"} className="chart-label">
                    {k > 0 ? " " : ""}
                    {it.label}
                    {it.tip ? <title>{it.tip}</title> : null}
                  </tspan>
                ))}
              </text>
            ))}
          </g>
        );
      })}
    </svg>
  );
}

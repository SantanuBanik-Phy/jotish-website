// North-Indian (diamond) style chart. House 1 is the top-centre diamond and
// houses run anticlockwise. Each house shows its sign number and occupants.
import { NAKSHATRA_BN, PLANET_BN, PLANET_SHORT_BN, RASHI_BN } from "@/lib/astro/constants";
import { formatDmsBn, toBn } from "@/lib/astro/bn";
import type { PlanetRow } from "@/lib/astro/types";

const S = 300;

// [planet label anchor x, y, sign number x, y, max labels per line]
const HOUSE_POS: [number, number, number, number, number][] = [
  [150, 68, 150, 132, 3], // 1
  [75, 26, 75, 62, 3], // 2
  [24, 75, 62, 75, 1], // 3
  [75, 143, 132, 150, 3], // 4
  [24, 225, 62, 225, 1], // 5
  [75, 266, 75, 240, 3], // 6
  [150, 222, 150, 170, 3], // 7
  [225, 266, 225, 240, 3], // 8
  [276, 225, 238, 225, 1], // 9
  [225, 143, 168, 150, 3], // 10
  [276, 75, 238, 75, 1], // 11
  [225, 26, 225, 62, 3], // 12
];

export interface ChartItem {
  label: string;
  house: number; // 1-12 counted from the lagna
  sign: number; // 0-11
  tip?: string; // hover text
}

export function itemsFromRows(
  lagna: PlanetRow,
  planets: PlanetRow[],
  opts: { navamsha?: boolean; withDegrees?: boolean } = {},
): { lagnaSign: number; items: ChartItem[] } {
  const lagnaSign = opts.navamsha ? lagna.navamsha : lagna.rashi;
  const items: ChartItem[] = [
    {
      label: "ল",
      house: 1,
      sign: lagnaSign,
      tip: `লগ্ন: ${RASHI_BN[lagnaSign]}${opts.navamsha ? "" : ` ${formatDmsBn(lagna.degInSign)}`}`,
    },
  ];
  for (const p of planets) {
    if (p.id === "lagna") continue;
    const sign = opts.navamsha ? p.navamsha : p.rashi;
    let label = PLANET_SHORT_BN[p.id];
    if (p.retrograde && p.id !== "rahu" && p.id !== "ketu") label += "(ব)";
    if (opts.withDegrees) label += ` ${toBn(Math.floor(p.degInSign))}°`;
    const house = ((sign - lagnaSign + 12) % 12) + 1;
    const tip = opts.navamsha
      ? `${PLANET_BN[p.id]}: নবাংশে ${RASHI_BN[sign]}`
      : `${PLANET_BN[p.id]}: ${RASHI_BN[sign]} ${formatDmsBn(p.degInSign)}, ${toBn(house)} ভাব, ${NAKSHATRA_BN[p.nakshatra]} (${toBn(p.pada)})${p.retrograde && p.id !== "rahu" && p.id !== "ketu" ? ", বক্রী" : ""}`;
    items.push({ label, house, sign, tip });
  }
  return { lagnaSign, items };
}

export default function NorthChart({
  lagnaSign,
  items,
  title,
  color = "#9b1c1c",
}: {
  lagnaSign: number;
  items: ChartItem[];
  title?: string;
  color?: string;
}) {
  const byHouse: ChartItem[][] = Array.from({ length: 12 }, () => []);
  for (const it of items) byHouse[it.house - 1].push(it);
  return (
    <svg
      viewBox={`0 0 ${S} ${S}`}
      className="h-full w-full"
      role="img"
      aria-label={title ?? "কুণ্ডলী"}
    >
      <rect x="1" y="1" width={S - 2} height={S - 2} fill="#fffdf5" stroke={color} strokeWidth="2.5" />
      <g stroke={color} strokeWidth="1.6" fill="none">
        <line x1="0" y1="0" x2={S} y2={S} />
        <line x1={S} y1="0" x2="0" y2={S} />
        <polygon points={`${S / 2},0 ${S},${S / 2} ${S / 2},${S} 0,${S / 2}`} />
      </g>
      {HOUSE_POS.map(([px, py, sx, sy, perLine], h) => {
        const sign = ((lagnaSign + h) % 12) + 1;
        const labels = byHouse[h];
        const lines: ChartItem[][] = [];
        for (let i = 0; i < labels.length; i += perLine)
          lines.push(labels.slice(i, i + perLine));
        const lh = lines.length > 4 ? 13 : 15;
        const y0 = py - ((lines.length - 1) * lh) / 2;
        return (
          <g key={h}>
            <text
              x={sx}
              y={sy}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize="12"
              fill="#7a5b14"
            >
              {toBn(sign)}
            </text>
            {lines.map((ln, i) => (
              <text
                key={i}
                x={px}
                y={y0 + i * lh}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize={perLine === 1 ? 12 : 13}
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

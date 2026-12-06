"use client";
// Interactive on-screen reading: charts, current dasha, doshas, yogas, readings.
import { useMemo, useState } from "react";
import {
  NAKSHATRA_BN,
  PLANET_BN,
  RASHI_BN,
  VAAR_BN,
  type PlanetId,
} from "@/lib/astro/constants";
import { formatDmsBn, toBn } from "@/lib/astro/bn";
import {
  currentDasha,
  doshas,
  lagnaReading,
  lifeAreas,
  planetReadings,
  rashiReading,
  yogas,
  type Finding,
  type Level,
} from "@/lib/astro/analysis";
import { vimshottariAntardashas, type DashaPeriod } from "@/lib/astro/dasha";
import { jdToLocal } from "@/lib/astro/time";
import type { KundaliResult } from "@/lib/astro/types";
import { setChartStyle, type ChartStyle } from "@/lib/prefs";
import { bengaliDateText, formatYmdBn, planetStatus } from "@/lib/patra/format";
import { formatDateShortBn } from "@/lib/astro/bn";
import KundaliChart from "./KundaliChart";
import { NAKSHATRA_INFO, bhavaTable, gochar, luckyInfo, upcomingPeriods } from "@/lib/astro/details";
import { itemsFromRows } from "./NorthChart";

const LEVEL_STYLE: Record<Level, string> = {
  good: "border-emerald-300 bg-emerald-50 text-emerald-900",
  ok: "border-lime-300 bg-lime-50 text-lime-900",
  mixed: "border-amber-300 bg-amber-50 text-amber-900",
  bad: "border-red-300 bg-red-50 text-red-900",
};
const LEVEL_LABEL: Record<Level, string> = { good: "উত্তম", ok: "শুভ", mixed: "মিশ্র", bad: "সাবধান" };

function jdDate(r: KundaliResult, jd: number): string {
  const d = jdToLocal(jd, r.input.place.timezone, r.input.place.utcOffsetMinutes ?? null);
  return formatDateShortBn({ year: d.year, month: d.month, day: d.day });
}

function Badge({ level }: { level: Level }) {
  return <span className={`rounded-full border px-2 py-0.5 text-xs font-bold ${LEVEL_STYLE[level]}`}>{LEVEL_LABEL[level]}</span>;
}

function FindingCard({ f }: { f: Finding }) {
  return (
    <div className={`rounded-lg border p-3 ${LEVEL_STYLE[f.level]}`}>
      <div className="mb-1 flex items-center justify-between gap-2">
        <h4 className="font-bold">{f.title}</h4>
        <span className="text-xs font-bold">{f.present ? (f.level === "good" ? "আছে ✓" : "আছে") : "নেই ✓"}</span>
      </div>
      <p className="text-sm leading-relaxed">{f.text}</p>
      {f.remedy && <p className="mt-2 text-sm"><b>প্রতিকার:</b> {f.remedy}</p>}
    </div>
  );
}

export type ReportTab = "summary" | "readings" | "bhava" | "dosha" | "dasha";

export default function Report({
  r,
  tab,
  chartStyle,
}: {
  r: KundaliResult;
  tab: ReportTab;
  chartStyle: ChartStyle;
}) {
  // "Now" = the moment the kundali was calculated (re-calculated on every open).
  const jdNow = r.transit.jd;
  const cd = useMemo(() => currentDasha(r, jdNow), [r, jdNow]);
  const ds = useMemo(() => doshas(r), [r]);
  const ys = useMemo(() => yogas(r), [r]);
  const areas = useMemo(() => lifeAreas(r), [r]);
  const readings = useMemo(() => planetReadings(r), [r]);
  const bhavas = useMemo(() => bhavaTable(r), [r]);
  const transits = useMemo(() => gochar(r), [r]);
  const lucky = useMemo(() => luckyInfo(r), [r]);
  const upcoming = useMemo(() => upcomingPeriods(r, jdNow, 10), [r, jdNow]);
  const [openMd, setOpenMd] = useState<number | null>(null);
  const [selected, setSelected] = useState<PlanetId | null>(null);

  const d1 = itemsFromRows(r.lagna, r.planets, { withDegrees: chartStyle === "north" });
  const d9 = itemsFromRows(r.lagna, r.planets, { navamsha: true });
  const p = r.panchang;

  if (tab === "summary")
    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="font-semibold text-amber-950">কুণ্ডলীর ধরন:</span>
          {(["east", "north"] as ChartStyle[]).map((s) => (
            <button
              key={s}
              onClick={() => setChartStyle(s)}
              className={`rounded-full border px-3 py-1 ${chartStyle === s ? "border-red-800 bg-red-800 text-amber-50" : "border-amber-400 bg-white hover:bg-amber-50"}`}
            >
              {s === "east" ? "বাংলা (পূর্ব ভারতীয়)" : "উত্তর ভারতীয়"}
            </button>
          ))}
          <span className="text-xs text-gray-500">গ্রহের উপর মাউস রাখলে/চাপলে বিস্তারিত দেখাবে</span>
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          <div className="card">
            <h3 className="card-title">রাশিচক্র (জন্ম কুণ্ডলী)</h3>
            <div className="mx-auto aspect-square max-w-sm">
              <KundaliChart style={chartStyle} lagnaSign={d1.lagnaSign} items={d1.items} centerText={["রাশিচক্র", `লগ্ন: ${RASHI_BN[r.lagna.rashi]}`]} />
            </div>
          </div>
          <div className="card">
            <h3 className="card-title">নবাংশ চক্র (D9)</h3>
            <div className="mx-auto aspect-square max-w-sm">
              <KundaliChart style={chartStyle} lagnaSign={d9.lagnaSign} items={d9.items} centerText={["নবাংশ", `লগ্ন: ${RASHI_BN[r.lagna.navamsha]}`]} />
            </div>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["লগ্ন", `${RASHI_BN[r.lagna.rashi]} ${formatDmsBn(r.lagna.degInSign)}`],
            ["রাশি", `${RASHI_BN[r.moon.rashi]} (${PLANET_BN[r.moon.rashiLord]})`],
            ["নক্ষত্র", `${NAKSHATRA_BN[p.nakshatra.index]} — ${toBn(p.nakshatra.pada)} পদ`],
            ["তিথি", `${p.tithi.paksha} ${p.tithi.name}`],
            ["বার", VAAR_BN[p.weekday]],
            ["বাংলা তারিখ", bengaliDateText(r)],
            ["গণ / বর্ণ", `${r.moon.gana} / ${r.moon.varna}`],
            ["যোনি / নাড়ী", `${r.moon.yoni} / ${r.moon.nadi}`],
          ].map(([k, v]) => (
            <div key={k} className="stat">
              <div className="text-xs text-amber-800">{k}</div>
              <div className="font-serif font-bold text-red-900">{v}</div>
            </div>
          ))}
        </div>

        {cd && (
          <div className="card border-red-300 bg-gradient-to-br from-white to-amber-50">
            <h3 className="card-title">বর্তমানে চলমান দশা (বিংশোত্তরী)</h3>
            <div className="mb-3 grid gap-2 sm:grid-cols-3">
              {[
                ["মহাদশা", cd.md],
                ["অন্তর্দশা", cd.ad],
                ["প্রত্যন্তর দশা", cd.pd],
              ].map(([label, d]) => {
                const dp = d as DashaPeriod;
                return (
                  <div key={label as string} className="rounded-lg bg-red-800 p-3 text-amber-50">
                    <div className="text-xs opacity-80">{label as string}</div>
                    <div className="text-xl font-extrabold">{PLANET_BN[dp.lord]}</div>
                    <div className="text-xs">{jdDate(r, dp.startJd)} → {jdDate(r, dp.endJd)}</div>
                  </div>
                );
              })}
            </div>
            <p className="text-sm leading-relaxed">{cd.text}</p>
          </div>
        )}

        <div className="card">
          <h3 className="card-title">গ্রহস্ফুট</h3>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="bg-red-800 text-amber-50">
                  {["গ্রহ", "রাশি", "অংশ", "ভাব", "নক্ষত্র (পদ)", "নক্ষত্রপতি", "অবস্থা"].map((h) => (
                    <th key={h} className="px-2 py-1.5 text-left">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[r.lagna, ...r.planets].map((row) => (
                  <tr
                    key={row.id}
                    className={`cursor-pointer border-b border-amber-100 hover:bg-amber-50 ${selected === row.id ? "bg-amber-100" : ""}`}
                    onClick={() => setSelected(row.id === "lagna" ? null : (row.id as PlanetId))}
                  >
                    <td className="px-2 py-1.5 font-bold text-red-900">{row.id === "lagna" ? "লগ্ন" : PLANET_BN[row.id]}</td>
                    <td className="px-2 py-1.5">{RASHI_BN[row.rashi]}</td>
                    <td className="px-2 py-1.5 tabular-nums">{formatDmsBn(row.degInSign)}</td>
                    <td className="px-2 py-1.5">{toBn(row.house)}</td>
                    <td className="px-2 py-1.5">{NAKSHATRA_BN[row.nakshatra]} ({toBn(row.pada)})</td>
                    <td className="px-2 py-1.5">{PLANET_BN[row.nakshatraLord]}</td>
                    <td className="px-2 py-1.5">{row.id === "lagna" ? "—" : planetStatus(row)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {selected && (
            <div className="mt-3 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm">
              <b className="text-red-900">{readings.find((x) => x.id === selected)!.title}</b>
              <p className="mt-1">{readings.find((x) => x.id === selected)!.text}</p>
            </div>
          )}
        </div>
      </div>
    );

  if (tab === "readings")
    return (
      <div className="space-y-5">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="card">
            <h3 className="card-title">লগ্ন ফল — {RASHI_BN[r.lagna.rashi]} লগ্ন</h3>
            <p className="leading-relaxed">{lagnaReading(r)}</p>
          </div>
          <div className="card">
            <h3 className="card-title">রাশি ফল — {RASHI_BN[r.moon.rashi]} রাশি</h3>
            <p className="leading-relaxed">{rashiReading(r)}</p>
          </div>
        </div>
        <div className="card">
          <h3 className="card-title">জীবনের বিভিন্ন দিক (ভাগ্য বিচার)</h3>
          <div className="grid gap-3 md:grid-cols-2">
            {areas.map((a) => (
              <div key={a.key} className="rounded-lg border border-amber-200 bg-white p-3">
                <div className="mb-1 flex items-center justify-between">
                  <h4 className="font-bold text-red-900">{a.title}</h4>
                  <Badge level={a.level} />
                </div>
                <div className="mb-2 h-1.5 overflow-hidden rounded bg-amber-100">
                  <div className="h-full bg-gradient-to-r from-amber-500 to-red-700" style={{ width: `${Math.max(8, Math.min(100, ((a.score + 4) / 11) * 100))}%` }} />
                </div>
                <p className="text-sm leading-relaxed">{a.text}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="card">
          <h3 className="card-title">প্রতিটি গ্রহের ফল</h3>
          <div className="space-y-2">
            {readings.map((x) => (
              <details key={x.id} className="group rounded-lg border border-amber-200 bg-white p-3 open:bg-amber-50">
                <summary className="cursor-pointer font-bold text-red-900">{x.title}</summary>
                <p className="mt-2 text-sm leading-relaxed">{x.text}</p>
              </details>
            ))}
          </div>
        </div>
        <p className="text-xs text-gray-500">
          এই ফলাফল শাস্ত্রীয় নিয়মের ভিত্তিতে স্বয়ংক্রিয়ভাবে তৈরি। চূড়ান্ত সিদ্ধান্তের আগে অভিজ্ঞ জ্যোতিষীর পরামর্শ নিন।
        </p>
      </div>
    );

  if (tab === "bhava") {
    const ni = NAKSHATRA_INFO[r.panchang.nakshatra.index];
    return (
      <div className="space-y-5">
        <div className="card bg-gradient-to-br from-white to-amber-50">
          <h3 className="card-title">জন্ম নক্ষত্র — {NAKSHATRA_BN[p.nakshatra.index]} ({toBn(p.nakshatra.pada)} পদ)</h3>
          <div className="grid gap-3 sm:grid-cols-4">
            {[
              ["দেবতা", ni.deity],
              ["প্রতীক", ni.symbol],
              ["প্রকৃতি", ni.nature],
              ["নক্ষত্রপতি", PLANET_BN[r.planets.find((x) => x.id === "moon")!.nakshatraLord]],
            ].map(([k, v]) => (
              <div key={k} className="stat">
                <div className="text-xs text-amber-800">{k}</div>
                <div className="font-bold text-red-900">{v}</div>
              </div>
            ))}
          </div>
          <p className="mt-3 leading-relaxed">{ni.text}</p>
        </div>

        <div className="card">
          <h3 className="card-title">শুভ রত্ন, রং ও সংখ্যা</h3>
          <div className="grid gap-3 md:grid-cols-3">
            {lucky.gems.map((g) => (
              <div key={g.planet} className="rounded-xl border border-amber-300 bg-gradient-to-br from-amber-50 to-white p-3 text-center">
                <div className="text-3xl">💎</div>
                <div className="font-serif text-lg font-bold text-red-900">{g.gem}</div>
                <div className="text-sm">{PLANET_BN[g.planet]} — {g.role}</div>
                <div className="text-xs text-gray-600">আঙুল: {g.finger}</div>
              </div>
            ))}
          </div>
          <div className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
            <div><b className="text-red-900">শুভ রং:</b> {lucky.colors}</div>
            <div><b className="text-red-900">শুভ সংখ্যা:</b> {lucky.numbers}</div>
            <div><b className="text-red-900">শুভ বার:</b> {lucky.days}</div>
            <div><b className="text-red-900">ইষ্ট উপাসনা:</b> {lucky.deity}</div>
            <div className="sm:col-span-2"><b className="text-red-900">শুভ নামাক্ষর:</b> {lucky.nameSyllables}</div>
            <div className="sm:col-span-2"><b className="text-red-900">সাবধান:</b> {lucky.avoid}</div>
          </div>
          <p className="mt-2 text-xs text-gray-500">রত্ন ধারণের আগে অভিজ্ঞ জ্যোতিষীর পরামর্শ ও রত্নের ওজন যাচাই করে নিন।</p>
        </div>

        <div className="card">
          <h3 className="card-title">দ্বাদশ ভাব বিচার</h3>
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {bhavas.map((b) => (
              <div key={b.house} className="rounded-xl border border-amber-200 bg-white p-3 shadow-sm">
                <div className="mb-1 flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-red-800 font-bold text-amber-50">{toBn(b.house)}</span>
                  <div>
                    <div className="font-bold text-red-900">{b.name} · {RASHI_BN[b.sign]}</div>
                    <div className="text-xs text-gray-600">{b.area}</div>
                  </div>
                </div>
                <p className="text-sm leading-relaxed">{b.text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (tab === "dosha")
    return (
      <div className="space-y-5">
        <div className="card">
          <h3 className="card-title">বর্তমান গোচর (শনি, বৃহস্পতি, রাহু)</h3>
          <div className="grid gap-3 md:grid-cols-3">
            {transits.map((t) => (
              <div key={t.planet} className={`rounded-lg border p-3 text-sm ${t.good ? LEVEL_STYLE.good : LEVEL_STYLE.mixed}`}>
                <div className="font-bold">{PLANET_BN[t.planet]} → {RASHI_BN[t.sign]}</div>
                <p className="mt-1">{t.text}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="card">
          <h3 className="card-title">দোষ বিচার</h3>
          <div className="grid gap-3 md:grid-cols-2">{ds.map((f) => <FindingCard key={f.key} f={f} />)}</div>
          <p className="mt-3 text-xs text-gray-500">সাড়েসাতি গণনা করা হয়েছে আজকের গোচর শনির অবস্থান থেকে।</p>
        </div>
        <div className="card">
          <h3 className="card-title">শুভ যোগ</h3>
          {ys.length === 0 ? (
            <p className="text-sm">প্রধান শাস্ত্রীয় যোগগুলির কোনোটি গঠিত হয়নি।</p>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">{ys.map((f) => <FindingCard key={f.key} f={f} />)}</div>
          )}
        </div>
      </div>
    );

  // dasha tab
  return (
    <div className="space-y-5">
      <div className="card bg-gradient-to-br from-white to-amber-50">
        <h3 className="card-title">আগামী সময়ের পূর্বাভাস (অন্তর্দশা অনুযায়ী)</h3>
        <ol className="relative space-y-3 border-l-2 border-amber-300 pl-4">
          {upcoming.map((u, i) => (
            <li key={i} className="relative">
              <span className={`absolute -left-[23px] top-1 h-3.5 w-3.5 rounded-full border-2 border-white ${u.current ? "bg-red-700" : "bg-amber-400"}`} />
              <div className="font-bold text-red-900">
                {PLANET_BN[u.md]} / {PLANET_BN[u.ad]}
                {u.current && <span className="ml-2 rounded bg-red-800 px-1.5 py-0.5 text-xs text-amber-50">চলছে</span>}
                <span className="ml-2 text-sm font-normal text-gray-600">{jdDate(r, u.startJd)} → {jdDate(r, u.endJd)}</span>
              </div>
              <p className="text-sm">{u.text}</p>
            </li>
          ))}
        </ol>
      </div>
      <div className="card">
        <h3 className="card-title">বিংশোত্তরী মহাদশা ও অন্তর্দশা</h3>
        <p className="mb-3 text-sm">জন্মকালে {PLANET_BN[r.vimshottari.birthLord]} দশা ভোগ্য {formatYmdBn(r.vimshottari.balanceYears)}। যে কোনো মহাদশায় চাপ দিলে তার অন্তর্দশা দেখাবে।</p>
        <div className="space-y-2">
          {r.vimshottari.periods.map((m, i) => {
            const running = m.startJd <= jdNow && jdNow < m.endJd;
            const md: DashaPeriod = { lord: m.lord, years: m.years, startJd: m.startJd, endJd: m.endJd };
            const open = openMd === i || (openMd === null && running);
            return (
              <div key={i} className={`rounded-lg border ${running ? "border-red-400" : "border-amber-200"} bg-white`}>
                <button className="flex w-full items-center justify-between px-3 py-2 text-left" onClick={() => setOpenMd(open ? -1 : i)}>
                  <span className="font-bold text-red-900">
                    {PLANET_BN[m.lord]} মহাদশা <span className="font-normal text-gray-600">({toBn(m.years)} বছর)</span>
                    {running && <span className="ml-2 rounded bg-red-800 px-1.5 py-0.5 text-xs text-amber-50">চলছে</span>}
                  </span>
                  <span className="text-sm tabular-nums">{jdDate(r, m.startJd)} → {jdDate(r, m.endJd)}</span>
                </button>
                {open && (
                  <div className="grid gap-1 border-t border-amber-100 p-2 text-sm sm:grid-cols-3">
                    {vimshottariAntardashas(md).map((a, k) => {
                      const ar = a.startJd <= jdNow && jdNow < a.endJd;
                      return (
                        <div key={k} className={`rounded px-2 py-1 ${ar ? "bg-amber-200 font-bold" : "bg-amber-50"}`}>
                          {PLANET_BN[m.lord]}/{PLANET_BN[a.lord]}: {jdDate(r, a.startJd)} → {jdDate(r, a.endJd)}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
      <div className="card">
        <h3 className="card-title">অষ্টোত্তরী মহাদশা</h3>
        <p className="mb-3 text-sm">জন্মকালে {PLANET_BN[r.ashtottari.birthLord]} দশা ভোগ্য {formatYmdBn(r.ashtottari.balanceYears)}।</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {r.ashtottari.periods.map((m, i) => {
            const running = m.startJd <= jdNow && jdNow < m.endJd;
            return (
              <div key={i} className={`flex justify-between rounded-lg border px-3 py-2 ${running ? "border-red-400 bg-amber-100 font-bold" : "border-amber-200 bg-white"}`}>
                <span>{PLANET_BN[m.lord]} ({toBn(m.years)})</span>
                <span className="tabular-nums">{jdDate(r, m.startJd)} → {jdDate(r, m.endJd)}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

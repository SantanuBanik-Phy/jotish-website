"use client";
import { useState } from "react";
import { NAKSHATRA_BN, RASHI_BN } from "@/lib/astro/constants";
import { toBn } from "@/lib/astro/bn";
import { currentDasha, doshas, lifeAreas } from "@/lib/astro/analysis";
import { ashtakoota, extraChecks, kootaExplanation, type ExtraCheck, type MatchResult } from "@/lib/astro/matching";
import { PLANET_BN, NATURAL_FRIENDS, NATURAL_ENEMIES, RASHI_LORD } from "@/lib/astro/constants";
import { useChartStyle, setChartStyle, type ChartStyle } from "@/lib/prefs";
import KundaliChart from "./KundaliChart";
import { itemsFromRows } from "./NorthChart";
import type { BirthInput, KundaliResult } from "@/lib/astro/types";
import PersonForm, { EMPTY_PERSON, draftToInput, type PersonDraft } from "./PersonForm";

async function fetchKundali(input: BirthInput): Promise<KundaliResult> {
  const res = await fetch("/api/kundali", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "গণনায় সমস্যা");
  return data as KundaliResult;
}

const moonOf = (k: KundaliResult) => {
  const m = k.planets.find((p) => p.id === "moon")!;
  return { rashi: m.rashi, degInSign: m.degInSign, nakshatra: m.nakshatra, pada: m.pada };
};

const LEVEL_BG = {
  good: "from-emerald-600 to-emerald-800",
  ok: "from-lime-600 to-green-800",
  mixed: "from-amber-500 to-amber-700",
  bad: "from-red-600 to-red-800",
};

export default function MilanApp() {
  const [boy, setBoy] = useState<PersonDraft>(EMPTY_PERSON);
  const [girl, setGirl] = useState<PersonDraft>(EMPTY_PERSON);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [res, setRes] = useState<{ m: MatchResult; x: ExtraCheck[]; b: KundaliResult; g: KundaliResult } | null>(null);
  const chartStyle = useChartStyle();

  async function run() {
    setError(null);
    const bi = draftToInput(boy, "male");
    const gi = draftToInput(girl, "female");
    if (typeof bi === "string") return setError(`পাত্র: ${bi}`);
    if (typeof gi === "string") return setError(`পাত্রী: ${gi}`);
    setBusy(true);
    try {
      const [b, g] = await Promise.all([fetchKundali(bi), fetchKundali(gi)]);
      setRes({ m: ashtakoota(moonOf(b), moonOf(g)), x: extraChecks(moonOf(b), moonOf(g)), b, g });
      setTimeout(() => document.getElementById("milan-result")?.scrollIntoView({ behavior: "smooth" }), 50);
    } catch (e) {
      setError(e instanceof Error ? e.message : "গণনায় সমস্যা");
    } finally {
      setBusy(false);
    }
  }

  const manglik = res
    ? { b: doshas(res.b).find((d) => d.key === "manglik")!, g: doshas(res.g).find((d) => d.key === "manglik")! }
    : null;

  return (
    <main className="mx-auto max-w-6xl px-3 py-6 sm:px-6">
      <h1 className="font-serif text-3xl font-extrabold text-red-900">বিবাহ মিলন (অষ্টকূট গুণ মিলন)</h1>
      <p className="mb-5 text-amber-900">পাত্র ও পাত্রীর জন্ম বিবরণ দিন — ৩৬ গুণের মধ্যে কত গুণ মিলছে, নাড়ী-ভকূট দোষ ও মাঙ্গলিক বিচার দেখুন।</p>
      <div className="grid gap-5 md:grid-cols-2">
        <PersonForm title="পাত্র (বর)" value={boy} onChange={setBoy} />
        <PersonForm title="পাত্রী (কনে)" value={girl} onChange={setGirl} />
      </div>
      {error && <div className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}
      <button className="btn-primary mt-4 w-full sm:w-auto" onClick={run} disabled={busy}>
        {busy ? "মিলানো হচ্ছে…" : "মিলন দেখুন"}
      </button>

      {res && manglik && <MilanResult res={res} manglik={manglik} chartStyle={chartStyle} />}
    </main>
  );
}

function lordRelation(a: KundaliResult, b: KundaliResult): string {
  const la = RASHI_LORD[a.lagna.rashi];
  const lb = RASHI_LORD[b.lagna.rashi];
  if (la === lb) return `দুজনেরই লগ্নপতি ${PLANET_BN[la]} — স্বভাব ও জীবনদৃষ্টিতে গভীর মিল।`;
  const rel = (x: typeof la, y: typeof la) =>
    NATURAL_FRIENDS[x]?.includes(y) ? "মিত্র" : NATURAL_ENEMIES[x]?.includes(y) ? "শত্রু" : "সম";
  return `পাত্রের লগ্নপতি ${PLANET_BN[la]}, পাত্রীর লগ্নপতি ${PLANET_BN[lb]} — পারস্পরিক সম্পর্ক: ${rel(la, lb)} / ${rel(lb, la)}।`;
}

function PersonPanel({ who, k, chartStyle }: { who: string; k: KundaliResult; chartStyle: ChartStyle }) {
  const d1 = itemsFromRows(k.lagna, k.planets);
  const ds = doshas(k);
  const marriage = lifeAreas(k).find((a) => a.key === "marriage")!;
  const cd = currentDasha(k, k.transit.jd);
  const flag = (key: string) => ds.find((d) => d.key === key)!;
  return (
    <div className="card">
      <h3 className="card-title">{who}: {k.input.name}</h3>
      <div className="mx-auto aspect-square max-w-xs">
        <KundaliChart style={chartStyle} lagnaSign={d1.lagnaSign} items={d1.items} centerText={[k.input.name.split(" ")[0], `লগ্ন: ${RASHI_BN[k.lagna.rashi]}`]} />
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
        <div className="stat"><div className="text-xs text-amber-800">লগ্ন</div><b className="text-red-900">{RASHI_BN[k.lagna.rashi]}</b></div>
        <div className="stat"><div className="text-xs text-amber-800">রাশি</div><b className="text-red-900">{RASHI_BN[k.moon.rashi]}</b></div>
        <div className="stat"><div className="text-xs text-amber-800">নক্ষত্র</div><b className="text-red-900">{NAKSHATRA_BN[k.panchang.nakshatra.index]} ({toBn(k.panchang.nakshatra.pada)})</b></div>
        <div className="stat"><div className="text-xs text-amber-800">গণ / নাড়ী</div><b className="text-red-900">{k.moon.gana} / {k.moon.nadi}</b></div>
      </div>
      <div className="mt-3 space-y-2 text-sm">
        <p className="rounded-md bg-amber-50 p-2"><b>সপ্তম ভাব (দাম্পত্য):</b> {marriage.text}</p>
        {(["manglik", "kaalsarp", "sadesati"] as const).map((key) => {
          const f = flag(key);
          return (
            <p key={key} className={`rounded-md p-2 ${f.present ? (f.level === "bad" ? "bg-red-50 text-red-900" : "bg-amber-50 text-amber-900") : "bg-emerald-50 text-emerald-900"}`}>
              <b>{f.title}:</b> {f.present ? "আছে" : "নেই"} — {f.text}
            </p>
          );
        })}
        {cd && (
          <p className="rounded-md bg-white p-2 ring-1 ring-amber-200">
            <b>বর্তমান দশা:</b> {PLANET_BN[cd.md.lord]} মহাদশা / {PLANET_BN[cd.ad.lord]} অন্তর্দশা
          </p>
        )}
      </div>
    </div>
  );
}

function Gauge({ value, max }: { value: number; max: number }) {
  const pct = value / max;
  const r = 52;
  const c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 120 120" className="h-36 w-36">
      <circle cx="60" cy="60" r={r} fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="12" />
      <circle cx="60" cy="60" r={r} fill="none" stroke="#fff" strokeWidth="12" strokeLinecap="round" strokeDasharray={`${c * pct} ${c}`} transform="rotate(-90 60 60)" />
      <text x="60" y="56" textAnchor="middle" fontSize="26" fontWeight="800" fill="#fff">{toBn(value)}</text>
      <text x="60" y="78" textAnchor="middle" fontSize="11" fill="#fff">/ ৩৬ গুণ</text>
    </svg>
  );
}

function MilanResult({
  res,
  manglik,
  chartStyle,
}: {
  res: { m: MatchResult; x: ExtraCheck[]; b: KundaliResult; g: KundaliResult };
  manglik: { b: ReturnType<typeof doshas>[number]; g: ReturnType<typeof doshas>[number] };
  chartStyle: ChartStyle;
}) {
  const extraOk = res.x.filter((x) => x.ok).length;
  const nadiZero = res.m.kootas.find((k) => k.key === "nadi")!.score === 0;
  const bhakootZero = res.m.kootas.find((k) => k.key === "bhakoot")!.score === 0;
  const effective = (f: typeof manglik.b) => f.strength === "strong";
  const label = (f: typeof manglik.b) =>
    f.strength === "strong" ? "পূর্ণ মাঙ্গলিক" : f.strength === "mild" ? "আংশিক (চন্দ্র থেকে)" : f.strength === "cancelled" ? "দোষ আছে কিন্তু খণ্ডিত" : "মাঙ্গলিক নন";
  const mb = effective(manglik.b);
  const mg = effective(manglik.g);
  const mangText =
    `পাত্র: ${label(manglik.b)}; পাত্রী: ${label(manglik.g)}। ` +
    (mb === mg
      ? mb
        ? "উভয়েই পূর্ণ মাঙ্গলিক — দোষ পরস্পর খণ্ডিত, বিবাহে বাধা নেই।"
        : "কার্যকর (খণ্ডনহীন) মাঙ্গলিক দোষ কারোরই নেই — এ দিক থেকে বাধা নেই।"
      : "একজন পূর্ণ মাঙ্গলিক, অন্যজন নন — বিবাহের আগে প্রতিকার ও বিশদ বিচার প্রয়োজন।");
  const summary = [
    `অষ্টকূট মতে ${toBn(res.m.total)} গুণ মিলেছে — ${res.m.verdict}`,
    nadiZero ? "নাড়ী দোষ রয়েছে, যা শাস্ত্রমতে সবচেয়ে গুরুত্বপূর্ণ।" : "নাড়ী দোষ নেই।",
    bhakootZero ? "ভকূট দোষ রয়েছে।" : "ভকূট শুভ।",
    mangText,
    `দশকূটের অতিরিক্ত চারটি বিচারের মধ্যে ${toBn(extraOk)}টি শুভ।`,
    lordRelation(res.b, res.g),
  ].join(" ");
  return (
    <section id="milan-result" className="mt-8 scroll-mt-20 space-y-5">
      <div className={`flex flex-col items-center gap-4 rounded-2xl bg-gradient-to-br ${LEVEL_BG[res.m.level]} p-6 text-white shadow-xl sm:flex-row`}>
        <Gauge value={res.m.total} max={36} />
        <div>
          <div className="text-sm opacity-90">{res.b.input.name} ♥ {res.g.input.name}</div>
          <div className="font-serif text-2xl font-extrabold">{res.m.verdict}</div>
          <p className="mt-2 text-sm leading-relaxed opacity-95">{summary}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="font-semibold">কুণ্ডলীর ধরন:</span>
        {(["east", "north"] as ChartStyle[]).map((s) => (
          <button key={s} onClick={() => setChartStyle(s)} className={`rounded-full border px-3 py-1 ${chartStyle === s ? "border-red-800 bg-red-800 text-amber-50" : "border-amber-400 bg-white"}`}>
            {s === "east" ? "বাংলা" : "উত্তর ভারতীয়"}
          </button>
        ))}
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        <PersonPanel who="পাত্র" k={res.b} chartStyle={chartStyle} />
        <PersonPanel who="পাত্রী" k={res.g} chartStyle={chartStyle} />
      </div>

      <div className="card">
        <h3 className="card-title">অষ্টকূট বিস্তারিত</h3>
        <div className="grid gap-3 md:grid-cols-2">
          {res.m.kootas.map((k) => (
            <div key={k.key} className="rounded-xl border border-amber-200 bg-white p-3">
              <div className="flex items-center justify-between">
                <b className="text-red-900">{k.name} <span className="font-normal text-gray-500">— {k.note}</span></b>
                <span className={`font-bold ${k.score === 0 ? "text-red-700" : k.score === k.max ? "text-emerald-700" : "text-amber-700"}`}>
                  {toBn(k.score)}/{toBn(k.max)}
                </span>
              </div>
              <div className="my-2 h-2 overflow-hidden rounded bg-amber-100">
                <div className={`h-full ${k.score === 0 ? "bg-red-500" : k.score === k.max ? "bg-emerald-500" : "bg-amber-500"}`} style={{ width: `${(k.score / k.max) * 100}%` }} />
              </div>
              <div className="text-xs text-gray-600">পাত্র: {k.boy} · পাত্রী: {k.girl}</div>
              <p className="mt-1 text-sm">{kootaExplanation(k)}</p>
            </div>
          ))}
        </div>
        {res.m.notes.length > 0 && (
          <ul className="mt-3 list-disc pl-5 text-sm text-amber-900">
            {res.m.notes.map((n) => <li key={n}>{n}</li>)}
          </ul>
        )}
      </div>

      <div className="card">
        <h3 className="card-title">অতিরিক্ত বিচার (দশকূট)</h3>
        <div className="grid gap-3 md:grid-cols-2">
          {res.x.map((x) => (
            <div key={x.key} className={`rounded-lg border p-3 text-sm ${x.ok ? "border-emerald-300 bg-emerald-50" : "border-amber-300 bg-amber-50"}`}>
              <b>{x.name}: {x.ok ? "শুভ ✓" : "দোষ"}</b>
              <p className="mt-1">{x.text}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <h3 className="card-title">মাঙ্গলিক ও লগ্ন বিচার</h3>
        <p className="text-sm">{mangText}</p>
        <p className="mt-2 text-sm">{lordRelation(res.b, res.g)}</p>
        <p className="mt-3 text-xs text-gray-500">এই বিচার শাস্ত্রীয় নিয়মে স্বয়ংক্রিয়ভাবে তৈরি; চূড়ান্ত সিদ্ধান্তের আগে অভিজ্ঞ জ্যোতিষীর পরামর্শ নিন।</p>
      </div>
    </section>
  );
}

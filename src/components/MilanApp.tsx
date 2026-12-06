"use client";
import { useState } from "react";
import { NAKSHATRA_BN, RASHI_BN } from "@/lib/astro/constants";
import { toBn } from "@/lib/astro/bn";
import { doshas } from "@/lib/astro/analysis";
import { ashtakoota, type MatchResult } from "@/lib/astro/matching";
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
  const [res, setRes] = useState<{ m: MatchResult; b: KundaliResult; g: KundaliResult } | null>(null);

  async function run() {
    setError(null);
    const bi = draftToInput(boy, "male");
    const gi = draftToInput(girl, "female");
    if (typeof bi === "string") return setError(`পাত্র: ${bi}`);
    if (typeof gi === "string") return setError(`পাত্রী: ${gi}`);
    setBusy(true);
    try {
      const [b, g] = await Promise.all([fetchKundali(bi), fetchKundali(gi)]);
      setRes({ m: ashtakoota(moonOf(b), moonOf(g)), b, g });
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

      {res && manglik && (
        <section className="mt-8 space-y-5">
          <div className={`rounded-2xl bg-gradient-to-br ${LEVEL_BG[res.m.level]} p-6 text-white shadow-lg`}>
            <div className="text-sm opacity-90">মোট গুণ</div>
            <div className="font-serif text-5xl font-extrabold">
              {toBn(res.m.total)} <span className="text-2xl">/ ৩৬</span>
            </div>
            <div className="mt-2 text-lg font-semibold">{res.m.verdict}</div>
            <div className="mt-3 h-3 overflow-hidden rounded-full bg-white/25">
              <div className="h-full rounded-full bg-white" style={{ width: `${(res.m.total / 36) * 100}%` }} />
            </div>
          </div>
          <div className="card overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead>
                <tr className="bg-red-800 text-amber-50">
                  {["কূট", "পাত্র", "পাত্রী", "প্রাপ্ত / পূর্ণ", "বিষয়"].map((h) => (
                    <th key={h} className="px-2 py-1.5 text-left">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {res.m.kootas.map((k) => (
                  <tr key={k.key} className="border-b border-amber-100">
                    <td className="px-2 py-1.5 font-bold text-red-900">{k.name}</td>
                    <td className="px-2 py-1.5">{k.boy}</td>
                    <td className="px-2 py-1.5">{k.girl}</td>
                    <td className="px-2 py-1.5">
                      <span className={`font-bold ${k.score === 0 ? "text-red-700" : k.score === k.max ? "text-emerald-700" : ""}`}>
                        {toBn(k.score)} / {toBn(k.max)}
                      </span>
                    </td>
                    <td className="px-2 py-1.5 text-gray-600">{k.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {res.m.notes.length > 0 && (
              <ul className="mt-3 list-disc pl-5 text-sm text-amber-900">
                {res.m.notes.map((n) => <li key={n}>{n}</li>)}
              </ul>
            )}
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {([["পাত্র", res.b, manglik.b], ["পাত্রী", res.g, manglik.g]] as const).map(([who, k, md]) => (
              <div key={who} className="card">
                <h3 className="card-title">{who}: {k.input.name}</h3>
                <p className="text-sm">রাশি {RASHI_BN[k.moon.rashi]} · নক্ষত্র {NAKSHATRA_BN[k.panchang.nakshatra.index]} ({toBn(k.panchang.nakshatra.pada)}) · লগ্ন {RASHI_BN[k.lagna.rashi]}</p>
                <p className={`mt-2 rounded-md p-2 text-sm ${md.present ? "bg-amber-50 text-amber-900" : "bg-emerald-50 text-emerald-900"}`}>
                  <b>{md.title}:</b> {md.present ? "আছে" : "নেই"} — {md.text}
                </p>
              </div>
            ))}
          </div>
          <p className="rounded-lg border border-amber-300 bg-white p-3 text-sm">
            <b>মাঙ্গলিক বিচার:</b>{" "}
            {manglik.b.present === manglik.g.present
              ? manglik.b.present
                ? "উভয়েরই মাঙ্গলিক দোষ আছে — দোষ পরস্পর খণ্ডিত, বিবাহে বাধা নেই।"
                : "কারোরই মাঙ্গলিক দোষ নেই।"
              : "একজনের মাঙ্গলিক দোষ আছে, অন্যজনের নেই — বিবাহের আগে প্রতিকার ও বিশদ বিচার প্রয়োজন।"}
          </p>
        </section>
      )}
    </main>
  );
}

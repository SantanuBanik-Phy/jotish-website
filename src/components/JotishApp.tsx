"use client";
import { useRef, useState } from "react";
import type { BirthInput, KundaliResult } from "@/lib/astro/types";
import { toBn } from "@/lib/astro/bn";
import { useBrand } from "@/lib/brand";
import { deleteSaved, saveKundali, useSaved } from "@/lib/storage";
import Patra from "./Patra";
import PlaceSearch from "./PlaceSearch";
import ScaleToFit from "./ScaleToFit";
import Report, { type ReportTab } from "./Report";
import { useChartStyle } from "@/lib/prefs";
import ZodiacWheel from "./ZodiacWheel";

// 297mm at 96 dpi.
const PAGE_WIDTH_PX = Math.round((297 / 25.4) * 96);

interface FormState {
  name: string;
  fatherName: string;
  motherName: string;
  gender: "male" | "female";
  date: string;
  hour: string; // 1-12
  minute: string;
  ampm: "AM" | "PM";
  placeName: string;
  lat: string;
  lon: string;
  timezone: string;
  useManualOffset: boolean;
  offset: string; // e.g. +05:30
}

const EMPTY: FormState = {
  name: "",
  fatherName: "",
  motherName: "",
  gender: "male",
  date: "",
  hour: "",
  minute: "",
  ampm: "AM",
  placeName: "",
  lat: "",
  lon: "",
  timezone: "",
  useManualOffset: false,
  offset: "+05:30",
};

function parseOffset(s: string): number | null {
  const m = /^([+-])?(\d{1,2}):?(\d{2})$/.exec(s.trim());
  if (!m) return null;
  const v = Number(m[2]) * 60 + Number(m[3]);
  return m[1] === "-" ? -v : v;
}

function to24h(hour: string, minute: string, ampm: "AM" | "PM"): string | null {
  const h = Number(hour);
  const mi = Number(minute);
  if (!Number.isInteger(h) || h < 1 || h > 12) return null;
  if (!Number.isInteger(mi) || mi < 0 || mi > 59) return null;
  const h24 = (h % 12) + (ampm === "PM" ? 12 : 0);
  return `${String(h24).padStart(2, "0")}:${String(mi).padStart(2, "0")}`;
}

function formFromInput(i: BirthInput): FormState {
  const [hh, mm] = i.time.split(":").map(Number);
  const off = i.place.utcOffsetMinutes;
  return {
    name: i.name,
    fatherName: i.fatherName ?? "",
    motherName: i.motherName ?? "",
    gender: i.gender,
    date: i.date,
    hour: String(hh % 12 === 0 ? 12 : hh % 12),
    minute: String(mm).padStart(2, "0"),
    ampm: hh < 12 ? "AM" : "PM",
    placeName: i.place.name,
    lat: String(i.place.lat),
    lon: String(i.place.lon),
    timezone: i.place.timezone,
    useManualOffset: off !== undefined && off !== null,
    offset:
      off !== undefined && off !== null
        ? `${off < 0 ? "-" : "+"}${String(Math.floor(Math.abs(off) / 60)).padStart(2, "0")}:${String(Math.abs(off) % 60).padStart(2, "0")}`
        : "+05:30",
  };
}

export default function JotishApp() {
  const [f, setF] = useState<FormState>(EMPTY);
  const [result, setResult] = useState<KundaliResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [pdfBusy, setPdfBusy] = useState(false);
  const saved = useSaved();
  const brand = useBrand();
  const chartStyle = useChartStyle();
  const [tab, setTab] = useState<ReportTab | "patra">("summary");
  const patraRef = useRef<HTMLDivElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);

  const set = <K extends keyof FormState>(k: K, v: FormState[K]) =>
    setF((s) => ({ ...s, [k]: v }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const time = to24h(f.hour, f.minute, f.ampm);
    if (!time) return setError("সঠিক জন্ম সময় দিন (ঘণ্টা ১-১২, মিনিট ০-৫৯)");
    const lat = Number(f.lat);
    const lon = Number(f.lon);
    if (!f.lat || !f.lon || !Number.isFinite(lat) || !Number.isFinite(lon))
      return setError("জন্মস্থান তালিকা থেকে বেছে নিন অথবা অক্ষাংশ/দ্রাঘিমাংশ দিন");
    let offset: number | null = null;
    if (f.useManualOffset) {
      offset = parseOffset(f.offset);
      if (offset === null) return setError("UTC অফসেট এভাবে দিন: +05:30");
    } else if (!f.timezone) {
      return setError("টাইমজোন পাওয়া যায়নি — জন্মস্থান আবার বেছে নিন বা অফসেট দিন");
    }
    const input: BirthInput = {
      name: f.name,
      fatherName: f.fatherName,
      motherName: f.motherName,
      gender: f.gender,
      date: f.date,
      time,
      place: {
        name: f.placeName || `${lat.toFixed(3)}, ${lon.toFixed(3)}`,
        lat,
        lon,
        timezone: f.timezone || "UTC",
        utcOffsetMinutes: offset,
      },
    };
    await compute(input);
  }

  async function compute(input: BirthInput) {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/kundali", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "গণনায় সমস্যা");
      setResult(data as KundaliResult);
      setTab("summary");
      saveKundali(data as KundaliResult);
      setTimeout(() => previewRef.current?.scrollIntoView({ behavior: "smooth" }), 50);
    } catch (err) {
      setError(err instanceof Error ? err.message : "গণনায় সমস্যা");
    } finally {
      setBusy(false);
    }
  }

  async function downloadPdf() {
    if (!patraRef.current || !result) return;
    setPdfBusy(true);
    try {
      const [{ toJpeg }, { jsPDF }] = await Promise.all([
        import("html-to-image"),
        import("jspdf"),
      ]);
      const pages = Array.from(
        patraRef.current.querySelectorAll<HTMLElement>(".patra-page"),
      );
      const pdf = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
      for (let k = 0; k < pages.length; k++) {
        const img = await toJpeg(pages[k], {
          quality: 0.92,
          pixelRatio: 2,
          cacheBust: true,
          style: { transform: "none", margin: "0" },
        });
        if (k > 0) pdf.addPage("a4", "landscape");
        pdf.addImage(img, "JPEG", 0, 0, 297, 210);
      }
      pdf.save(`janmapatrika-${result.input.date}.pdf`);
    } catch (err) {
      setError("PDF তৈরি করা যায়নি। প্রিন্ট → Save as PDF ব্যবহার করুন।");
      console.error(err);
    } finally {
      setPdfBusy(false);
    }
  }

  return (
    <main className="mx-auto max-w-6xl px-3 py-5 sm:px-6 print:m-0 print:max-w-none print:p-0">
      <section className="no-print relative mb-6 overflow-hidden rounded-2xl border border-amber-300 bg-gradient-to-br from-red-900 via-red-800 to-amber-600 p-5 text-amber-50 shadow-lg sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-16 opacity-40 sm:-right-6 sm:-top-10 sm:opacity-70">
          <ZodiacWheel size={300} />
        </div>
        <p className="text-sm font-semibold text-amber-200">॥ শ্রীশ্রী গণেশায় নমঃ ॥</p>
        <h1 className="relative mt-1 font-serif text-4xl font-extrabold drop-shadow sm:text-5xl">{brand.orgName}</h1>
        <p className="relative mt-2 max-w-2xl text-amber-100">
          নাম, জন্ম তারিখ, সময় ও স্থান দিন — সুইস এফিমেরিস দিয়ে নির্ভুল বৈদিক গণনায় তৈরি হবে আপনার শুভ জন্মপত্রিকা,
          বর্তমান দশা, দোষ-যোগ বিচার ও জীবনের প্রতিটি দিকের ফলাফল।
        </p>
        <div className="relative mt-4 flex max-w-2xl flex-wrap gap-2 text-xs">
          {["☉ লাহিড়ী অয়নাংশ", "☽ বাংলা ও উত্তর ভারতীয় কুণ্ডলী", "♃ বিংশোত্তরী ও অষ্টোত্তরী দশা", "♂ মাঙ্গলিক · কালসর্প · সাড়েসাতি", "♀ বিবাহ মিলন", "🖨 প্রিন্ট ও PDF"].map((t) => (
            <span key={t} className="rounded-full border border-amber-200/40 bg-white/15 px-3 py-1 backdrop-blur">{t}</span>
          ))}
        </div>
      </section>

      <div className="no-print grid gap-5 lg:grid-cols-[1fr_300px]">
        <form onSubmit={submit} className="card space-y-4">
          <h2 className="card-title">জন্ম বিবরণ লিখুন</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="lbl sm:col-span-2">
              নাম *
              <input className="field" required value={f.name} onChange={(e) => set("name", e.target.value)} />
            </label>
            <label className="lbl">
              পিতার নাম
              <input className="field" value={f.fatherName} onChange={(e) => set("fatherName", e.target.value)} />
            </label>
            <label className="lbl">
              মাতার নাম
              <input className="field" value={f.motherName} onChange={(e) => set("motherName", e.target.value)} />
            </label>
            <fieldset className="lbl">
              লিঙ্গ *
              <div className="mt-1 flex gap-4">
                {(["male", "female"] as const).map((g) => (
                  <label key={g} className="flex items-center gap-1.5 font-normal">
                    <input type="radio" name="gender" checked={f.gender === g} onChange={() => set("gender", g)} />
                    {g === "male" ? "পুরুষ" : "স্ত্রী"}
                  </label>
                ))}
              </div>
            </fieldset>
            <label className="lbl">
              জন্ম তারিখ *
              <input type="date" className="field" required min="1800-01-01" max="2399-12-31" value={f.date} onChange={(e) => set("date", e.target.value)} />
            </label>
            <div className="lbl sm:col-span-2">
              জন্ম সময় * <span className="font-normal text-gray-500">(স্থানীয় সময়)</span>
              <div className="mt-1 flex gap-2">
                <input className="field w-20" inputMode="numeric" placeholder="ঘণ্টা" required value={f.hour} onChange={(e) => set("hour", e.target.value.replace(/\D/g, "").slice(0, 2))} aria-label="ঘণ্টা" />
                <span className="self-center text-lg">:</span>
                <input className="field w-20" inputMode="numeric" placeholder="মিনিট" required value={f.minute} onChange={(e) => set("minute", e.target.value.replace(/\D/g, "").slice(0, 2))} aria-label="মিনিট" />
                <select className="field w-28" value={f.ampm} onChange={(e) => set("ampm", e.target.value as "AM" | "PM")} aria-label="AM/PM">
                  <option value="AM">AM (পূর্বাহ্ণ)</option>
                  <option value="PM">PM (অপরাহ্ণ)</option>
                </select>
              </div>
            </div>
            <div className="lbl sm:col-span-2">
              জন্মস্থান *
              <PlaceSearch
                value={f.placeName}
                onSelect={(p) =>
                  setF((s) => ({
                    ...s,
                    placeName: p.name,
                    lat: String(p.lat),
                    lon: String(p.lon),
                    timezone: p.timezone,
                  }))
                }
              />
            </div>
            <label className="lbl">
              অক্ষাংশ (Latitude)
              <input className="field" inputMode="decimal" placeholder="22.5726" value={f.lat} onChange={(e) => set("lat", e.target.value)} />
            </label>
            <label className="lbl">
              দ্রাঘিমাংশ (Longitude)
              <input className="field" inputMode="decimal" placeholder="88.3639" value={f.lon} onChange={(e) => set("lon", e.target.value)} />
            </label>
            <label className="lbl">
              টাইমজোন (IANA)
              <input className="field" placeholder="Asia/Kolkata" value={f.timezone} onChange={(e) => set("timezone", e.target.value)} />
            </label>
            <div className="lbl">
              <label className="flex items-center gap-1.5">
                <input type="checkbox" checked={f.useManualOffset} onChange={(e) => set("useManualOffset", e.target.checked)} />
                UTC অফসেট নিজে দিন
              </label>
              <input className="field" disabled={!f.useManualOffset} value={f.offset} onChange={(e) => set("offset", e.target.value)} placeholder="+05:30" />
            </div>
          </div>
          <p className="text-xs text-gray-600">
            টাইমজোন থেকে পুরনো তারিখের সঠিক অফসেট (যেমন ১৯৪২-৪৫ যুদ্ধকালীন সময়) স্বয়ংক্রিয়ভাবে নেওয়া হয়। জন্মসনদে অন্য কোনো সময় (যেমন কলকাতা সময়) লেখা থাকলে অফসেট নিজে দিন।
          </p>
          {error && <div className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}
          <button type="submit" disabled={busy} className="btn-primary w-full sm:w-auto">
            {busy ? "গণনা হচ্ছে…" : "জন্মপত্রিকা তৈরি করুন"}
          </button>
        </form>

        <aside className="card">
          <h2 className="card-title">সংরক্ষিত কোষ্ঠী</h2>
          {saved.length === 0 ? (
            <p className="text-sm text-gray-500">এখনও কিছু সংরক্ষিত নেই। তৈরি করা প্রতিটি পত্রিকা এই ব্রাউজারে সংরক্ষিত থাকবে।</p>
          ) : (
            <ul className="max-h-[480px] space-y-2 overflow-auto">
              {saved.map((s) => (
                <li key={s.id} className="flex items-start justify-between gap-2 rounded-md border border-amber-200 bg-amber-50/50 px-2 py-1.5">
                  <button
                    className="text-left"
                    onClick={() => {
                      setF(formFromInput(s.result.input));
                      void compute(s.result.input);
                    }}
                  >
                    <div className="font-semibold text-red-900">{s.result.input.name}</div>
                    <div className="text-xs text-gray-600">
                      {toBn(s.result.input.date.split("-").reverse().join("-"))} · {s.result.input.place.name}
                    </div>
                  </button>
                  <button
                    className="text-xs text-gray-400 hover:text-red-600"
                    aria-label="মুছুন"
                    onClick={() => {
                      deleteSaved(s.id);
                    }}
                  >
                    ✕
                  </button>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>

      {result && (
        <section ref={previewRef} className="mt-6 scroll-mt-20 print:mt-0">
          <div className="no-print mb-4">
            <h2 className="font-serif text-2xl font-bold text-red-900">{result.input.name}</h2>
            <p className="text-sm text-amber-900">
              {toBn(result.input.date.split("-").reverse().join("-"))} · {result.input.place.name}
            </p>
          </div>
          <div className="no-print sticky top-[58px] z-20 -mx-3 mb-4 overflow-x-auto bg-[#f6efe1]/95 px-3 py-2 backdrop-blur sm:mx-0 sm:px-0">
            <div className="flex gap-2">
              {([
                ["summary", "☸ কুণ্ডলী ও সারাংশ"],
                ["readings", "বিস্তারিত ফলাফল"],
                ["bhava", "ভাব, নক্ষত্র ও রত্ন"],
                ["dosha", "দোষ ও যোগ"],
                ["dasha", "দশা"],
                ["patra", "জন্মপত্রিকা (প্রিন্ট)"],
              ] as const).map(([k, label]) => (
                <button
                  key={k}
                  onClick={() => setTab(k)}
                  className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition ${tab === k ? "bg-red-800 text-amber-50 shadow" : "border border-amber-300 bg-white text-red-900 hover:bg-amber-50"}`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          {tab !== "patra" ? (
            <div className="no-print">
              <Report r={result} tab={tab} chartStyle={chartStyle} />
            </div>
          ) : (
            <>
              <div className="no-print mb-3 flex flex-wrap items-center gap-2">
                <button className="btn-primary" onClick={() => window.print()}>
                  🖨 প্রিন্ট করুন
                </button>
                <button className="btn-secondary" onClick={downloadPdf} disabled={pdfBusy}>
                  {pdfBusy ? "PDF তৈরি হচ্ছে…" : "⬇ PDF ডাউনলোড"}
                </button>
                <span className="text-xs text-gray-600">
                  প্রিন্টের সময় কাগজ A4 Landscape ও &quot;Background graphics&quot; চালু রাখুন।
                </span>
              </div>
              <ScaleToFit contentWidthPx={PAGE_WIDTH_PX}>
                <Patra ref={patraRef} r={result} brand={brand} chartStyle={chartStyle} />
              </ScaleToFit>
            </>
          )}
        </section>
      )}

      <footer className="no-print mt-8 text-center text-xs text-gray-500">
        গণনা: Swiss Ephemeris (নিরয়ণ, লাহিড়ী অয়নাংশ, ট্রু নোড) ·{" "}
        <a className="underline" href={process.env.NEXT_PUBLIC_SOURCE_URL || "https://github.com/SantanuBanik-Phy/jotish-website"}>সোর্স কোড (AGPL-3.0)</a>
      </footer>
    </main>
  );
}

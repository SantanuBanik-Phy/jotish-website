// Rule-based interpretation: current dasha, doshas, yogas and life areas.
// Pure functions over a KundaliResult (no ephemeris calls).
import {
  PLANET_BN,
  PLANETS,
  RASHI_BN,
  RASHI_LORD,
  type PlanetId,
} from "./constants";
import { norm360, toBn } from "./bn";
import { vimshottariAntardashas, type DashaPeriod } from "./dasha";
import { BHAVA, DASHA_TEXT, LAGNA_TEXT, PLANET_IN_HOUSE, PLANET_NATURE, RASHI_TEXT, REMEDY } from "./texts";
import type { KundaliResult, PlanetRow } from "./types";

export type Level = "good" | "ok" | "mixed" | "bad";

export interface Finding {
  key: string;
  title: string;
  present: boolean;
  level: Level;
  text: string;
  remedy?: string;
  /** Manglik only: strong (from lagna), mild (from moon only) or cancelled. */
  strength?: "strong" | "mild" | "cancelled" | "none";
}

const KENDRA = [1, 4, 7, 10];
const TRIKONA = [1, 5, 9];
const DUSTHANA = [6, 8, 12];
const UPACHAYA = [3, 6, 10, 11];

export function row(r: KundaliResult, id: PlanetId): PlanetRow {
  return r.planets.find((p) => p.id === id)!;
}

export function houseLord(r: KundaliResult, house: number): PlanetId {
  return RASHI_LORD[(r.lagna.rashi + house - 1) % 12];
}

export function isBenefic(r: KundaliResult, id: PlanetId): boolean {
  if (id === "jupiter" || id === "venus" || id === "mercury") return true;
  if (id === "moon") return r.panchang.tithi.index >= 5 && r.panchang.tithi.index <= 24; // bright moon
  return false;
}

/** Houses aspected (drishti) by a planet sitting in `from`. */
export function aspectedHouses(id: PlanetId, from: number): number[] {
  const offsets = [7];
  if (id === "mars") offsets.push(4, 8);
  if (id === "jupiter" || id === "rahu" || id === "ketu") offsets.push(5, 9);
  if (id === "saturn") offsets.push(3, 10);
  return offsets.map((o) => ((from - 1 + o - 1) % 12) + 1);
}

export function occupants(r: KundaliResult, house: number): PlanetId[] {
  return r.planets.filter((p) => p.house === house).map((p) => p.id as PlanetId);
}

export function aspectors(r: KundaliResult, house: number): PlanetId[] {
  return r.planets
    .filter((p) => aspectedHouses(p.id as PlanetId, p.house).includes(house))
    .map((p) => p.id as PlanetId);
}

const names = (ids: PlanetId[]) => ids.map((i) => PLANET_BN[i]).join(", ");

// ------------------------------------------------------------------ dasha
export interface CurrentDasha {
  md: DashaPeriod;
  ad: DashaPeriod;
  pd: DashaPeriod;
  antardashas: DashaPeriod[];
  text: string;
}

export function currentDasha(r: KundaliResult, jdNow: number): CurrentDasha | null {
  const mdRow = r.vimshottari.periods.find((p) => p.startJd <= jdNow && jdNow < p.endJd);
  if (!mdRow) return null;
  const md: DashaPeriod = { lord: mdRow.lord, years: mdRow.years, startJd: mdRow.startJd, endJd: mdRow.endJd };
  const antardashas = vimshottariAntardashas(md);
  const ad = antardashas.find((p) => p.startJd <= jdNow && jdNow < p.endJd)!;
  const pd = vimshottariAntardashas(ad).find((p) => p.startJd <= jdNow && jdNow < p.endJd)!;
  const mdRowP = row(r, md.lord);
  const adRowP = row(r, ad.lord);
  const text =
    `${DASHA_TEXT[md.lord]} মহাদশাপতি ${PLANET_BN[md.lord]} আপনার কুণ্ডলীতে ${toBn(mdRowP.house)} ভাবে (${BHAVA[mdRowP.house - 1].area}) ${RASHI_BN[mdRowP.rashi]} রাশিতে ${mdRowP.dignity !== "—" ? mdRowP.dignity + " অবস্থায় " : ""}আছেন, তাই এই সময়ে ঐ ভাবের বিষয়গুলি বিশেষভাবে সক্রিয় থাকবে। ` +
    `বর্তমানে ${PLANET_BN[ad.lord]}-এর অন্তর্দশা চলছে, যিনি ${toBn(adRowP.house)} ভাবে আছেন — ${BHAVA[adRowP.house - 1].area} সংক্রান্ত ঘটনা এই সময়ে ফলপ্রসূ হতে পারে।`;
  return { md, ad, pd, antardashas, text };
}

// ------------------------------------------------------------------ doshas
export function doshas(r: KundaliResult): Finding[] {
  const out: Finding[] = [];
  const mars = row(r, "mars");
  const moon = row(r, "moon");
  const MANGLIK = [1, 2, 4, 7, 8, 12];
  const fromLagna = mars.house;
  const fromMoon = ((mars.rashi - moon.rashi + 12) % 12) + 1;
  const mL = MANGLIK.includes(fromLagna);
  const mM = MANGLIK.includes(fromMoon);
  const cancels: string[] = [];
  if (["উচ্চ", "স্বক্ষেত্র", "মূলত্রিকোণ"].includes(mars.dignity)) cancels.push("মঙ্গল স্বক্ষেত্রে/উচ্চে আছেন");
  const jup = row(r, "jupiter");
  if (jup.rashi === mars.rashi || aspectedHouses("jupiter", jup.house).includes(mars.house))
    cancels.push("বৃহস্পতির দৃষ্টি বা যুতি আছে");
  if (mars.house === 2 && (mars.rashi === 2 || mars.rashi === 5)) cancels.push("দ্বিতীয়ে মিথুন/কন্যায় মঙ্গল");
  if (mars.house === 4 && (mars.rashi === 0 || mars.rashi === 7)) cancels.push("চতুর্থে নিজ রাশিতে মঙ্গল");
  if (mars.house === 12 && (mars.rashi === 1 || mars.rashi === 6)) cancels.push("দ্বাদশে বৃষ/তুলায় মঙ্গল");
  if (row(r, "venus").rashi === mars.rashi) cancels.push("শুক্র মঙ্গলের সাথে যুক্ত");
  if (mars.house === 8 && (mars.rashi === 8 || mars.rashi === 11)) cancels.push("অষ্টমে ধনু/মীনে মঙ্গল");
  const manglik = mL || mM;
  const strength = !manglik ? "none" : cancels.length ? "cancelled" : mL ? "strong" : "mild";
  out.push({
    key: "manglik",
    strength,
    title: "মাঙ্গলিক (কুজ) দোষ",
    present: manglik,
    level: !manglik ? "good" : cancels.length ? "mixed" : "bad",
    text: manglik
      ? `মঙ্গল লগ্ন থেকে ${toBn(fromLagna)} ভাবে${mL ? " (দোষযুক্ত)" : ""} এবং চন্দ্র থেকে ${toBn(fromMoon)} ভাবে${mM ? " (দোষযুক্ত)" : ""} আছেন। ${mL && mM ? "উভয় দিক থেকে দোষ — প্রবল।" : mL ? "লগ্ন থেকে দোষ — পূর্ণ মাঙ্গলিক।" : "শুধু চন্দ্র থেকে দোষ — আংশিক (মৃদু) মাঙ্গলিক; অনেক পঞ্জিকা একে মাঙ্গলিক ধরে না।"}${cancels.length ? ` তবে দোষ খণ্ডন হচ্ছে: ${cancels.join("; ")}।` : ""} বিবাহের আগে পাত্র/পাত্রীর কুণ্ডলী মিলিয়ে নেওয়া উচিত; উভয়ের মাঙ্গলিক দোষ থাকলে দোষ কেটে যায়।`
      : `মঙ্গল লগ্ন থেকে ${toBn(fromLagna)} ও চন্দ্র থেকে ${toBn(fromMoon)} ভাবে — মাঙ্গলিক দোষ নেই।`,
    remedy: manglik ? REMEDY.mars : undefined,
  });

  // Kaal Sarp: all seven planets on one side of the Rahu–Ketu axis.
  const rahu = row(r, "rahu").lon;
  const seven = r.planets.filter((p) => p.id !== "rahu" && p.id !== "ketu");
  const offs = seven.map((p) => norm360(p.lon - rahu));
  const allOneSide = offs.every((o) => o < 180) || offs.every((o) => o > 180);
  out.push({
    key: "kaalsarp",
    title: "কালসর্প যোগ",
    present: allOneSide,
    level: allOneSide ? "bad" : "good",
    text: allOneSide
      ? `সাতটি গ্রহই রাহু-কেতু অক্ষের এক পাশে আছে (রাহু ${toBn(row(r, "rahu").house)} ভাবে, কেতু ${toBn(row(r, "ketu").house)} ভাবে)। জীবনে হঠাৎ বাধা ও বিলম্ব আসতে পারে, তবে পরিশ্রমে বড় সাফল্যও সম্ভব।`
      : "সব গ্রহ রাহু-কেতুর এক পাশে নেই — কালসর্প যোগ নেই।",
    remedy: allOneSide ? "নাগপঞ্চমীতে শিবপূজা, মহামৃত্যুঞ্জয় মন্ত্র জপ, " + REMEDY.rahu : undefined,
  });

  // Sade Sati / Dhaiya from current Saturn transit.
  const satSign = Math.floor(norm360(r.transit.saturn) / 30);
  const rel = ((satSign - moon.rashi + 12) % 12) + 1;
  let ss: Finding;
  if (rel === 12 || rel === 1 || rel === 2) {
    const phase = rel === 12 ? "প্রথম (উদয়)" : rel === 1 ? "দ্বিতীয় (শিখর)" : "তৃতীয় (অস্ত)";
    ss = {
      key: "sadesati",
      title: "শনির সাড়েসাতি",
      present: true,
      level: "bad",
      text: `বর্তমানে গোচরে শনি ${RASHI_BN[satSign]} রাশিতে, অর্থাৎ জন্মরাশি ${RASHI_BN[moon.rashi]} থেকে ${toBn(rel)} স্থানে — সাড়েসাতির ${phase} পর্যায় চলছে। দায়িত্ব ও পরিশ্রম বাড়বে, ধৈর্য ও সংযম রাখলে শনি শেষে স্থায়ী ফল দেন।`,
      remedy: REMEDY.saturn,
    };
  } else if (rel === 4 || rel === 8) {
    ss = {
      key: "sadesati",
      title: rel === 4 ? "কণ্টক শনি (আড়াই বছর)" : "অষ্টম শনি (আড়াই বছর)",
      present: true,
      level: "mixed",
      text: `গোচরে শনি ${RASHI_BN[satSign]} রাশিতে, জন্মরাশি থেকে ${toBn(rel)} স্থানে। সাড়েসাতি নয়, তবে ${rel === 4 ? "গৃহ ও মানসিক শান্তিতে" : "স্বাস্থ্য ও আকস্মিক ব্যয়ে"} সতর্কতা দরকার।`,
      remedy: REMEDY.saturn,
    };
  } else {
    ss = {
      key: "sadesati",
      title: "শনির সাড়েসাতি",
      present: false,
      level: "good",
      text: `গোচরে শনি ${RASHI_BN[satSign]} রাশিতে, জন্মরাশি ${RASHI_BN[moon.rashi]} থেকে ${toBn(rel)} স্থানে — এখন সাড়েসাতি বা আড়াই বছরের শনি চলছে না।`,
    };
  }
  out.push(ss);

  const sameSign = (a: PlanetId, b: PlanetId) => row(r, a).rashi === row(r, b).rashi;
  const grahan = (["sun", "moon"] as PlanetId[]).filter((x) => sameSign(x, "rahu") || sameSign(x, "ketu"));
  out.push({
    key: "grahan",
    title: "গ্রহণ দোষ",
    present: grahan.length > 0,
    level: grahan.length ? "mixed" : "good",
    text: grahan.length
      ? `${names(grahan)} রাহু/কেতুর সাথে একই রাশিতে আছেন। ${grahan.includes("moon") ? "মানসিক অস্থিরতা ও দুশ্চিন্তা হতে পারে। " : ""}${grahan.includes("sun") ? "আত্মবিশ্বাস ও পিতৃসুখে বাধা আসতে পারে।" : ""}`
      : "রবি বা চন্দ্র রাহু-কেতুর সাথে যুক্ত নন — গ্রহণ দোষ নেই।",
    remedy: grahan.length ? REMEDY[grahan[0]] : undefined,
  });

  const gc = sameSign("jupiter", "rahu") || sameSign("jupiter", "ketu");
  out.push({
    key: "guruchandal",
    title: "গুরু চণ্ডাল দোষ",
    present: gc,
    level: gc ? "mixed" : "good",
    text: gc
      ? "বৃহস্পতি রাহু/কেতুর সাথে যুক্ত। গুরুজন বা শাস্ত্রের প্রতি অবিশ্বাস, ভুল পরামর্শ থেকে সাবধান।"
      : "বৃহস্পতি রাহু-কেতু থেকে মুক্ত — গুরু চণ্ডাল দোষ নেই।",
    remedy: gc ? REMEDY.jupiter : undefined,
  });

  const pitru = sameSign("sun", "rahu") || sameSign("sun", "saturn") || row(r, "rahu").house === 9;
  out.push({
    key: "pitru",
    title: "পিতৃ দোষ",
    present: pitru,
    level: pitru ? "mixed" : "good",
    text: pitru
      ? "রবির সাথে রাহু/শনির যোগ অথবা নবমে রাহু — পূর্বপুরুষ সংক্রান্ত ঋণের ইঙ্গিত। পিতৃতর্পণ ও শ্রাদ্ধকর্ম শুভ।"
      : "পিতৃ দোষের লক্ষণ নেই।",
    remedy: pitru ? "অমাবস্যায় পিতৃতর্পণ, ব্রাহ্মণ ভোজন ও গরিবদের অন্নদান।" : undefined,
  });

  const around = r.planets.filter(
    (p) => !["sun", "moon", "rahu", "ketu"].includes(p.id) &&
      [1, 11].includes((p.rashi - moon.rashi + 12) % 12),
  );
  const withMoon = r.planets.filter((p) => !["moon", "rahu", "ketu", "sun"].includes(p.id) && p.rashi === moon.rashi);
  const kemaCancel = r.planets.some((p) => p.id !== "moon" && p.id !== "rahu" && p.id !== "ketu" && KENDRA.includes(p.house));
  const kema = around.length === 0 && withMoon.length === 0;
  out.push({
    key: "kemadruma",
    title: "কেমদ্রুম যোগ",
    present: kema,
    level: !kema ? "good" : kemaCancel ? "mixed" : "bad",
    text: kema
      ? `চন্দ্রের দুই পাশে (দ্বিতীয় ও দ্বাদশে) কোনো গ্রহ নেই — মানসিক একাকীত্ব ও অর্থে ওঠানামা হতে পারে।${kemaCancel ? " তবে লগ্ন থেকে কেন্দ্রে গ্রহ থাকায় এই যোগ অনেকটাই খণ্ডিত।" : ""}`
      : "চন্দ্রের পাশে গ্রহ আছে — কেমদ্রুম যোগ নেই।",
    remedy: kema ? REMEDY.moon : undefined,
  });
  return out;
}

// ------------------------------------------------------------------ yogas
export function yogas(r: KundaliResult): Finding[] {
  const out: Finding[] = [];
  const add = (key: string, title: string, text: string) =>
    out.push({ key, title, present: true, level: "good", text });
  const moon = row(r, "moon");
  const fromMoon = (p: PlanetRow) => ((p.rashi - moon.rashi + 12) % 12) + 1;

  const jup = row(r, "jupiter");
  if (KENDRA.includes(fromMoon(jup)) && jup.dignity !== "নীচ")
    add("gajakesari", "গজকেশরী যোগ", "বৃহস্পতি চন্দ্র থেকে কেন্দ্রে — বুদ্ধি, যশ, সম্পদ ও সমাজে সম্মানের যোগ।");

  const sun = row(r, "sun");
  const merc = row(r, "mercury");
  if (sun.rashi === merc.rashi && !merc.combust)
    add("budhaditya", "বুধাদিত্য যোগ", "রবি ও বুধ একই রাশিতে — তীক্ষ্ণ বুদ্ধি, শিক্ষা ও বাকপটুতায় সাফল্য।");

  const mahapurusha: [PlanetId, string, string][] = [
    ["mars", "রুচক", "সাহস, নেতৃত্ব ও শারীরিক শক্তি"],
    ["mercury", "ভদ্র", "বুদ্ধি, বাণিজ্য ও বাকপটুতা"],
    ["jupiter", "হংস", "জ্ঞান, ধর্ম ও সম্মান"],
    ["venus", "মালব্য", "সৌন্দর্য, বিলাস ও শিল্পগুণ"],
    ["saturn", "শশ", "ক্ষমতা, অধ্যবসায় ও জনপ্রভাব"],
  ];
  for (const [id, nm, gives] of mahapurusha) {
    const p = row(r, id);
    if (KENDRA.includes(p.house) && ["উচ্চ", "স্বক্ষেত্র", "মূলত্রিকোণ"].includes(p.dignity))
      add(`mp-${id}`, `${nm} মহাপুরুষ যোগ`, `${PLANET_BN[id]} কেন্দ্রে (${toBn(p.house)} ভাব) ${p.dignity} অবস্থায় — ${gives} প্রদান করে।`);
  }

  const mars = row(r, "mars");
  if (mars.rashi === moon.rashi || fromMoon(mars) === 7)
    add("chandramangal", "চন্দ্র-মঙ্গল যোগ", "চন্দ্র ও মঙ্গলের যুতি/দৃষ্টি — উপার্জনক্ষমতা ও ব্যবসায়িক বুদ্ধি প্রবল।");

  // Raja yoga: a kendra lord and a trikona lord together, or in exchange.
  const kLords = new Set([4, 7, 10].map((h) => houseLord(r, h)));
  const tLords = new Set([5, 9].map((h) => houseLord(r, h)));
  const seen = new Set<string>();
  for (const a of kLords)
    for (const b of tLords) {
      if (a === b) {
        const p = row(r, a);
        if (!DUSTHANA.includes(p.house) && !seen.has(a)) {
          seen.add(a);
          add(`yk-${a}`, "যোগকারক গ্রহ", `${PLANET_BN[a]} একই সাথে কেন্দ্র ও ত্রিকোণের অধিপতি এবং শুভ স্থানে আছেন — রাজযোগকারক, এর দশায় উন্নতি।`);
        }
        continue;
      }
      const pa = row(r, a);
      const pb = row(r, b);
      const key = [a, b].sort().join("-");
      if (seen.has(key)) continue;
      const together = pa.rashi === pb.rashi;
      const exchange = RASHI_LORD[pa.rashi] === b && RASHI_LORD[pb.rashi] === a;
      if (together || exchange) {
        seen.add(key);
        add(`raj-${key}`, "রাজযোগ", `কেন্দ্রপতি ${PLANET_BN[a]} ও ত্রিকোণপতি ${PLANET_BN[b]}-এর ${together ? "যুতি" : "পরিবর্তন (রাশি বিনিময়)"} — পদমর্যাদা, ক্ষমতা ও সাফল্যের যোগ।`);
      }
    }

  // Dhana yoga: lords of 2/11 with lords of 5/9.
  const wealth = new Set([2, 11].map((h) => houseLord(r, h)));
  for (const a of wealth)
    for (const b of tLords)
      if (a !== b && row(r, a).rashi === row(r, b).rashi && !seen.has(`d${a}${b}`)) {
        seen.add(`d${a}${b}`);
        add(`dhana-${a}-${b}`, "ধনযোগ", `ধন/লাভপতি ${PLANET_BN[a]} ও ত্রিকোণপতি ${PLANET_BN[b]} একত্রে — অর্থ ও সম্পদ বৃদ্ধির যোগ।`);
      }

  // Viparita raja yoga.
  for (const h of DUSTHANA) {
    const l = houseLord(r, h);
    const p = row(r, l);
    if (DUSTHANA.includes(p.house) && p.house !== h) {
      add(`vip-${h}`, "বিপরীত রাজযোগ", `${toBn(h)} ভাবের অধিপতি ${PLANET_BN[l]} ${toBn(p.house)} ভাবে — প্রতিকূলতা থেকে অপ্রত্যাশিত উত্থান।`);
    }
  }

  // Neecha bhanga.
  for (const p of r.planets) {
    if (p.dignity !== "নীচ") continue;
    const lord = row(r, RASHI_LORD[p.rashi]);
    if (KENDRA.includes(lord.house) || KENDRA.includes(fromMoon(lord)))
      add(`nb-${p.id}`, "নীচভঙ্গ রাজযোগ", `${PLANET_BN[p.id as PlanetId]} নীচস্থ, কিন্তু রাশিপতি ${PLANET_BN[lord.id as PlanetId]} কেন্দ্রে থাকায় নীচত্ব ভঙ্গ — প্রথমে বাধা, পরে বড় সাফল্য।`);
  }

  // Sunapha / Anapha / Durudhara.
  const second = r.planets.filter((p) => !["sun", "moon", "rahu", "ketu"].includes(p.id) && fromMoon(p) === 2);
  const twelfth = r.planets.filter((p) => !["sun", "moon", "rahu", "ketu"].includes(p.id) && fromMoon(p) === 12);
  if (second.length && twelfth.length) add("durudhara", "দুরুধরা যোগ", "চন্দ্রের দুই পাশেই গ্রহ — ধন, বাহন ও সুখ্যাতি।");
  else if (second.length) add("sunapha", "সুনফা যোগ", "চন্দ্রের দ্বিতীয়ে গ্রহ — নিজ উপার্জনে সম্পদ ও বুদ্ধি।");
  else if (twelfth.length) add("anapha", "অনফা যোগ", "চন্দ্রের দ্বাদশে গ্রহ — সুস্বাস্থ্য, সৌজন্য ও খ্যাতি।");

  // Amala yoga.
  const tenth = occupants(r, 10).filter((id) => isBenefic(r, id));
  if (tenth.length) add("amala", "অমলা যোগ", `দশমে শুভগ্রহ (${names(tenth)}) — নির্মল সুনাম ও সৎ কর্মজীবন।`);

  // Adhi yoga.
  const adhi = r.planets.filter((p) => ["jupiter", "venus", "mercury"].includes(p.id) && [6, 7, 8].includes(fromMoon(p)));
  if (adhi.length >= 2) add("adhi", "অধি যোগ", "চন্দ্র থেকে ষষ্ঠ-সপ্তম-অষ্টমে শুভগ্রহ — নেতৃত্ব, সমৃদ্ধি ও দীর্ঘায়ু।");

  return out;
}

// ------------------------------------------------------------------ life areas
export interface LifeArea {
  key: string;
  title: string;
  house: number;
  score: number;
  level: Level;
  text: string;
}

const CAREER_BY_PLANET: Record<PlanetId, string> = {
  sun: "সরকারি চাকরি, প্রশাসন, রাজনীতি, চিকিৎসা",
  moon: "জনসংযোগ, নার্সিং, খাদ্য, পর্যটন, জলসংক্রান্ত ব্যবসা",
  mars: "প্রকৌশল, পুলিশ-সেনা, ক্রীড়া, জমি-বাড়ি, সার্জারি",
  mercury: "ব্যবসা, হিসাবরক্ষণ, লেখালেখি, আইটি, সাংবাদিকতা",
  jupiter: "শিক্ষকতা, আইন, ব্যাংক, পৌরোহিত্য, পরামর্শদাতা",
  venus: "শিল্পকলা, ফ্যাশন, বিনোদন, হোটেল, সৌন্দর্যশিল্প",
  saturn: "শিল্প-কারখানা, খনিজ, আইন, শ্রম, প্রশাসনিক পদ",
  rahu: "প্রযুক্তি, বিদেশি সংস্থা, গবেষণা, রাজনীতি",
  ketu: "গবেষণা, জ্যোতিষ, আধ্যাত্মিক কাজ, সফটওয়্যার",
};

const AREAS: { key: string; title: string; house: number; karaka?: PlanetId }[] = [
  { key: "self", title: "ব্যক্তিত্ব ও স্বাস্থ্য", house: 1, karaka: "sun" },
  { key: "wealth", title: "ধন ও পরিবার", house: 2, karaka: "jupiter" },
  { key: "home", title: "গৃহ, মাতা ও সুখ", house: 4, karaka: "moon" },
  { key: "education", title: "বিদ্যা, বুদ্ধি ও সন্তান", house: 5, karaka: "jupiter" },
  { key: "marriage", title: "বিবাহ ও দাম্পত্য", house: 7, karaka: "venus" },
  { key: "fortune", title: "ভাগ্য ও ধর্ম", house: 9, karaka: "jupiter" },
  { key: "career", title: "কর্ম ও পেশা", house: 10, karaka: "saturn" },
  { key: "gains", title: "আয় ও লাভ", house: 11, karaka: "jupiter" },
  { key: "foreign", title: "ব্যয়, বিদেশ ও মোক্ষ", house: 12, karaka: "ketu" },
];

const LEVEL_TEXT: Record<Level, string> = {
  good: "এই দিকটি অত্যন্ত শুভ ও শক্তিশালী।",
  ok: "এই দিকটি সাধারণভাবে শুভ।",
  mixed: "এই দিকে মিশ্র ফল — চেষ্টা ও ধৈর্যে উন্নতি সম্ভব।",
  bad: "এই দিকে বাধা আছে, সতর্কতা ও প্রতিকার উপকারী।",
};

function dignityScore(d: string): number {
  switch (d) {
    case "উচ্চ":
      return 2;
    case "মূলত্রিকোণ":
    case "স্বক্ষেত্র":
      return 2;
    case "মিত্রক্ষেত্র":
      return 1;
    case "শত্রুক্ষেত্র":
      return -1;
    case "নীচ":
      return -2;
    default:
      return 0;
  }
}

export function lifeAreas(r: KundaliResult): LifeArea[] {
  return AREAS.map(({ key, title, house, karaka }) => {
    const lord = houseLord(r, house);
    const lp = row(r, lord);
    let score = 0;
    const why: string[] = [];
    const sign = (r.lagna.rashi + house - 1) % 12;
    if (KENDRA.includes(lp.house) || TRIKONA.includes(lp.house)) score += 2;
    else if ([2, 11].includes(lp.house)) score += 1;
    else if (DUSTHANA.includes(lp.house)) score -= 2;
    score += dignityScore(lp.dignity);
    if (lp.combust) score -= 1;
    why.push(
      `${BHAVA[house - 1].name} (${RASHI_BN[sign]})-এর অধিপতি ${PLANET_BN[lord]} ${toBn(lp.house)} ভাবে${lp.dignity !== "—" ? ` ${lp.dignity}` : ""}${lp.combust ? ", অস্তগত" : ""}${lp.retrograde && lord !== "rahu" && lord !== "ketu" ? ", বক্রী" : ""}।`,
    );
    const occ = occupants(r, house);
    const ben = occ.filter((id) => isBenefic(r, id));
    const mal = occ.filter((id) => !isBenefic(r, id));
    score += ben.length;
    score += UPACHAYA.includes(house) ? mal.length : -mal.length;
    if (occ.length) why.push(`এই ভাবে ${names(occ)} অবস্থান করছেন।`);
    const asp = aspectors(r, house);
    if (asp.includes("jupiter")) {
      score += 1;
      why.push("বৃহস্পতির শুভ দৃষ্টি আছে।");
    }
    if (asp.includes("saturn") && !UPACHAYA.includes(house)) {
      score -= 1;
      why.push("শনির দৃষ্টিতে বিলম্ব সম্ভব।");
    }
    if (karaka) {
      const kp = row(r, karaka);
      const ks = dignityScore(kp.dignity);
      score += Math.sign(ks);
      if (ks !== 0) why.push(`কারক ${PLANET_BN[karaka]} ${kp.dignity}।`);
    }
    const level: Level = score >= 4 ? "good" : score >= 2 ? "ok" : score >= 0 ? "mixed" : "bad";
    let extra = "";
    if (key === "career") {
      const fields = new Set<string>([CAREER_BY_PLANET[lord], ...occupants(r, 10).map((i) => CAREER_BY_PLANET[i])]);
      extra = ` উপযুক্ত কর্মক্ষেত্র: ${[...fields].join("; ")}।`;
    }
    if (key === "marriage") {
      const v = row(r, "venus");
      extra = ` দাম্পত্যকারক শুক্র ${toBn(v.house)} ভাবে ${RASHI_BN[v.rashi]} রাশিতে।`;
      const sat = row(r, "saturn");
      if (sat.house === 7 || aspectedHouses("saturn", sat.house).includes(7)) extra += " শনির প্রভাবে বিবাহে কিছু বিলম্ব হতে পারে।";
    }
    return {
      key,
      title,
      house,
      score,
      level,
      text: `${why.join(" ")}${extra} ${LEVEL_TEXT[level]}`,
    };
  });
}

// ------------------------------------------------------------------ descriptions
export interface PlanetReading {
  id: PlanetId;
  title: string;
  text: string;
}

export function planetReadings(r: KundaliResult): PlanetReading[] {
  return PLANETS.map((id) => {
    const p = row(r, id);
    const status: string[] = [];
    if (p.dignity !== "—") status.push(p.dignity);
    if (p.retrograde && id !== "rahu" && id !== "ketu") status.push("বক্রী");
    if (p.combust) status.push("অস্তগত");
    return {
      id,
      title: `${PLANET_BN[id]} — ${toBn(p.house)} ভাবে, ${RASHI_BN[p.rashi]} রাশিতে${status.length ? ` (${status.join(", ")})` : ""}`,
      text: `${PLANET_BN[id]} ${PLANET_NATURE[id]}। ${BHAVA[p.house - 1].name}ে (${BHAVA[p.house - 1].area}) অবস্থানের ফল: ${PLANET_IN_HOUSE[id][p.house - 1]}${p.dignity === "নীচ" ? " নীচস্থ হওয়ায় শুভফল কিছুটা কমে।" : p.dignity === "উচ্চ" ? " উচ্চস্থ হওয়ায় শুভফল বৃদ্ধি পায়।" : ""}`,
    };
  });
}

export function lagnaReading(r: KundaliResult): string {
  return LAGNA_TEXT[r.lagna.rashi];
}
export function rashiReading(r: KundaliResult): string {
  return RASHI_TEXT[r.moon.rashi];
}
export { REMEDY };

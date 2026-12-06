// Ashtakoota (অষ্টকূট) guna milan — 36 points.
import {
  NAKSHATRA_BN,
  NAKSHATRA_GANA,
  NAKSHATRA_NADI,
  NAKSHATRA_YONI_BN,
  NATURAL_ENEMIES,
  NATURAL_FRIENDS,
  PLANET_BN,
  RASHI_BN,
  RASHI_LORD,
  RASHI_VARNA_BN,
  vashyaBn,
  GANA_BN,
  NADI_BN,
  type PlanetId,
} from "./constants";
import { toBn } from "./bn";

export interface MoonInfo {
  rashi: number;
  degInSign: number;
  nakshatra: number;
  pada: number;
}

export interface Koota {
  key: string;
  name: string;
  max: number;
  score: number;
  boy: string;
  girl: string;
  note: string;
}

const VARNA_RANK: Record<string, number> = { "বিপ্র": 4, "ক্ষত্রিয়": 3, "বৈশ্য": 2, "শূদ্র": 1 };

const VASHYA_IDX: Record<string, number> = { "চতুষ্পদ": 0, "নর": 1, "জলচর": 2, "বনচর": 3, "কীট": 4 };
const VASHYA: number[][] = [
  [2, 1, 1, 0.5, 1],
  [1, 2, 0.5, 0, 1],
  [1, 0.5, 2, 1, 1],
  [0.5, 0, 1, 2, 0],
  [1, 1, 1, 0, 2],
];

const YONI_IDX: Record<string, number> = {
  "অশ্ব": 0, "গজ": 1, "মেষ": 2, "সর্প": 3, "শ্বান": 4, "মার্জার": 5, "মূষিক": 6,
  "গো": 7, "মহিষ": 8, "ব্যাঘ্র": 9, "মৃগ": 10, "বানর": 11, "নকুল": 12, "সিংহ": 13,
};
const YONI: number[][] = [
  [4, 2, 2, 3, 2, 2, 2, 1, 0, 1, 3, 3, 2, 1],
  [2, 4, 3, 3, 2, 2, 2, 2, 3, 1, 2, 3, 2, 0],
  [2, 3, 4, 2, 1, 2, 1, 3, 3, 1, 2, 0, 3, 1],
  [3, 3, 2, 4, 2, 1, 1, 1, 1, 2, 2, 2, 0, 2],
  [2, 2, 1, 2, 4, 2, 1, 2, 2, 1, 0, 2, 1, 1],
  [2, 2, 2, 1, 2, 4, 0, 2, 2, 1, 3, 3, 2, 1],
  [2, 2, 1, 1, 1, 0, 4, 2, 2, 2, 2, 2, 1, 2],
  [1, 2, 3, 1, 2, 2, 2, 4, 3, 0, 3, 2, 2, 1],
  [0, 3, 3, 1, 2, 2, 2, 3, 4, 1, 2, 2, 2, 1],
  [1, 1, 1, 2, 1, 1, 2, 0, 1, 4, 1, 1, 2, 1],
  [3, 2, 2, 2, 0, 3, 2, 3, 2, 1, 4, 2, 2, 1],
  [3, 3, 0, 2, 2, 3, 2, 2, 2, 1, 2, 4, 3, 2],
  [2, 2, 3, 0, 1, 2, 1, 2, 2, 2, 2, 3, 4, 2],
  [1, 0, 1, 2, 1, 1, 2, 1, 1, 1, 1, 2, 2, 4],
];

// Rows = boy's gana, cols = girl's gana (দেব, মনুষ্য, রাক্ষস).
const GANA: number[][] = [
  [6, 6, 1],
  [5, 6, 0],
  [1, 0, 6],
];

function relation(a: PlanetId, b: PlanetId): 1 | 0 | -1 {
  if (NATURAL_FRIENDS[a]?.includes(b)) return 1;
  if (NATURAL_ENEMIES[a]?.includes(b)) return -1;
  return 0;
}

function maitriScore(a: PlanetId, b: PlanetId): number {
  if (a === b) return 5;
  const x = relation(a, b);
  const y = relation(b, a);
  const s = x + y;
  if (x === 1 && y === 1) return 5;
  if (s === 1) return 4; // friend + neutral
  if (x === 0 && y === 0) return 3;
  if (s === 0) return 1; // friend + enemy
  if (s === -1) return 0.5; // neutral + enemy
  return 0;
}

function taraOk(from: number, to: number): boolean {
  const n = ((to - from + 27) % 27) + 1;
  const rem = n % 9;
  return ![3, 5, 7].includes(rem);
}

export interface MatchResult {
  kootas: Koota[];
  total: number;
  verdict: string;
  level: "good" | "ok" | "mixed" | "bad";
  notes: string[];
}

export function ashtakoota(boy: MoonInfo, girl: MoonInfo): MatchResult {
  const k: Koota[] = [];
  const notes: string[] = [];

  const bv = RASHI_VARNA_BN[boy.rashi];
  const gv = RASHI_VARNA_BN[girl.rashi];
  k.push({ key: "varna", name: "বর্ণ", max: 1, score: VARNA_RANK[bv] >= VARNA_RANK[gv] ? 1 : 0, boy: bv, girl: gv, note: "কর্মে মানসিক সামঞ্জস্য" });

  const bva = vashyaBn(boy.rashi, boy.degInSign);
  const gva = vashyaBn(girl.rashi, girl.degInSign);
  k.push({ key: "vashya", name: "বশ্য", max: 2, score: VASHYA[VASHYA_IDX[bva]][VASHYA_IDX[gva]], boy: bva, girl: gva, note: "পারস্পরিক আকর্ষণ ও নিয়ন্ত্রণ" });

  const t1 = taraOk(girl.nakshatra, boy.nakshatra);
  const t2 = taraOk(boy.nakshatra, girl.nakshatra);
  k.push({ key: "tara", name: "তারা", max: 3, score: (t1 ? 1.5 : 0) + (t2 ? 1.5 : 0), boy: NAKSHATRA_BN[boy.nakshatra], girl: NAKSHATRA_BN[girl.nakshatra], note: "ভাগ্য ও স্বাস্থ্যের সামঞ্জস্য" });

  const by = NAKSHATRA_YONI_BN[boy.nakshatra];
  const gy = NAKSHATRA_YONI_BN[girl.nakshatra];
  k.push({ key: "yoni", name: "যোনি", max: 4, score: YONI[YONI_IDX[by]][YONI_IDX[gy]], boy: by, girl: gy, note: "শারীরিক ও স্বভাবগত মিল" });

  const bl = RASHI_LORD[boy.rashi];
  const gl = RASHI_LORD[girl.rashi];
  k.push({ key: "maitri", name: "গ্রহমৈত্রী", max: 5, score: maitriScore(bl, gl), boy: PLANET_BN[bl], girl: PLANET_BN[gl], note: "মানসিক বন্ধুত্ব ও বোঝাপড়া" });

  const bg = NAKSHATRA_GANA[boy.nakshatra];
  const gg = NAKSHATRA_GANA[girl.nakshatra];
  k.push({ key: "gana", name: "গণ", max: 6, score: GANA[bg][gg], boy: GANA_BN[bg], girl: GANA_BN[gg], note: "স্বভাব ও মেজাজের মিল" });

  const dist = ((boy.rashi - girl.rashi + 12) % 12) + 1;
  const back = ((girl.rashi - boy.rashi + 12) % 12) + 1;
  const badPair = [
    [2, 12],
    [5, 9],
    [6, 8],
  ].some(([a, b]) => (dist === a && back === b) || (dist === b && back === a));
  let bhakoot = badPair ? 0 : 7;
  if (badPair && RASHI_LORD[boy.rashi] === RASHI_LORD[girl.rashi]) {
    bhakoot = 7;
    notes.push("রাশিপতি একই হওয়ায় ভকূট দোষ খণ্ডিত।");
  } else if (badPair) notes.push(`ভকূট দোষ (${toBn(dist)}/${toBn(back)})— আর্থিক ও পারিবারিক বিষয়ে সতর্কতা।`);
  k.push({ key: "bhakoot", name: "ভকূট", max: 7, score: bhakoot, boy: RASHI_BN[boy.rashi], girl: RASHI_BN[girl.rashi], note: "পারিবারিক সুখ ও সমৃদ্ধি" });

  const bn = NAKSHATRA_NADI[boy.nakshatra];
  const gn = NAKSHATRA_NADI[girl.nakshatra];
  let nadi = bn === gn ? 0 : 8;
  if (bn === gn) {
    if (boy.nakshatra === girl.nakshatra && boy.pada !== girl.pada) {
      nadi = 8;
      notes.push("একই নক্ষত্র কিন্তু ভিন্ন পদ — নাড়ী দোষ খণ্ডিত।");
    } else if (boy.rashi === girl.rashi && boy.nakshatra !== girl.nakshatra) {
      nadi = 8;
      notes.push("একই রাশি কিন্তু ভিন্ন নক্ষত্র — নাড়ী দোষ খণ্ডিত।");
    } else notes.push("নাড়ী দোষ — সন্তান ও স্বাস্থ্য বিষয়ে প্রতিকার (মহামৃত্যুঞ্জয় জপ) পরামর্শযোগ্য।");
  }
  k.push({ key: "nadi", name: "নাড়ী", max: 8, score: nadi, boy: NADI_BN[bn], girl: NADI_BN[gn], note: "স্বাস্থ্য ও বংশধারা" });

  const total = k.reduce((s, x) => s + x.score, 0);
  const level = total >= 28 ? "good" : total >= 24 ? "ok" : total >= 18 ? "mixed" : "bad";
  const verdict =
    level === "good"
      ? "উত্তম মিলন — বিবাহের জন্য অত্যন্ত শুভ।"
      : level === "ok"
        ? "ভালো মিলন — বিবাহ শুভ।"
        : level === "mixed"
          ? "মধ্যম মিলন — বিবাহ চলতে পারে, দোষগুলির প্রতিকার করে নেওয়া ভালো।"
          : "নিম্ন মিলন (১৮-র কম) — শাস্ত্রমতে বিবাহ পরামর্শযোগ্য নয়, অভিজ্ঞ জ্যোতিষীর পরামর্শ নিন।";
  return { kootas: k, total, verdict, level, notes };
}

// ------------------------------------------------------------------
// Additional (দশকূট / দক্ষিণী) checks and koota explanations.

export interface ExtraCheck {
  key: string;
  name: string;
  ok: boolean;
  text: string;
}

const RAJJU_BN = ["পাদ", "কটি", "নাভি", "কণ্ঠ", "শির"];
const RAJJU_SEQ = [0, 1, 2, 3, 4, 3, 2, 1, 0];
export function rajjuOf(nak: number): number {
  return RAJJU_SEQ[nak % 9];
}

const VEDHA: [number, number][] = [
  [0, 17], [1, 16], [2, 15], [3, 14], [5, 21], [6, 20], [7, 19], [8, 18],
  [9, 26], [10, 25], [11, 24], [12, 23], [4, 22], [4, 13], [13, 22],
];

export function extraChecks(boy: MoonInfo, girl: MoonInfo): ExtraCheck[] {
  const n = ((boy.nakshatra - girl.nakshatra + 27) % 27) + 1; // girl → boy count
  const out: ExtraCheck[] = [];
  const mahendra = [4, 7, 10, 13, 16, 19, 22, 25].includes(n);
  out.push({
    key: "mahendra",
    name: "মাহেন্দ্র কূট",
    ok: mahendra,
    text: mahendra
      ? `পাত্রীর নক্ষত্র থেকে পাত্রের নক্ষত্র ${toBn(n)}তম — মাহেন্দ্র শুভ, বংশবৃদ্ধি ও সমৃদ্ধির ইঙ্গিত।`
      : `পাত্রীর নক্ষত্র থেকে পাত্রের নক্ষত্র ${toBn(n)}তম — মাহেন্দ্র কূট মেলেনি (বিশেষ দোষ নয়)।`,
  });
  const sd = n >= 13;
  out.push({
    key: "streedeergha",
    name: "স্ত্রী-দীর্ঘ",
    ok: sd,
    text: sd
      ? `দূরত্ব ${toBn(n)} (১৩ বা বেশি) — স্ত্রীর সুখ ও সৌভাগ্যের জন্য শুভ।`
      : `দূরত্ব ${toBn(n)} (১৩-র কম) — স্ত্রী-দীর্ঘ মেলেনি; অন্য কূট ভালো হলে গৌণ।`,
  });
  const br = rajjuOf(boy.nakshatra);
  const gr = rajjuOf(girl.nakshatra);
  out.push({
    key: "rajju",
    name: "রজ্জু",
    ok: br !== gr,
    text:
      br !== gr
        ? `পাত্র ${RAJJU_BN[br]} রজ্জু, পাত্রী ${RAJJU_BN[gr]} রজ্জু — ভিন্ন, রজ্জু দোষ নেই।`
        : `দুজনেই ${RAJJU_BN[br]} রজ্জু — রজ্জু দোষ (দক্ষিণী মতে দাম্পত্য দীর্ঘায়ুর জন্য গুরুত্বপূর্ণ)।`,
  });
  const vedha = VEDHA.some(
    ([a, b]) => (a === boy.nakshatra && b === girl.nakshatra) || (b === boy.nakshatra && a === girl.nakshatra),
  );
  out.push({
    key: "vedha",
    name: "বেধ",
    ok: !vedha,
    text: vedha
      ? `${NAKSHATRA_BN[boy.nakshatra]} ও ${NAKSHATRA_BN[girl.nakshatra]} পরস্পর বেধ নক্ষত্র — বেধ দোষ, বাধা ও মনোমালিন্যের ইঙ্গিত।`
      : "নক্ষত্রদ্বয়ের মধ্যে বেধ নেই।",
  });
  return out;
}

/** One explanatory sentence per koota depending on how much it scored. */
export function kootaExplanation(k: Koota): string {
  const full = k.score === k.max;
  const zero = k.score === 0;
  const E: Record<string, [string, string, string]> = {
    varna: [
      "বর্ণ মিলেছে — পারস্পরিক শ্রদ্ধা ও কর্মে সহযোগিতা থাকবে।",
      "",
      "পাত্রীর বর্ণ পাত্রের থেকে উচ্চ — অহং ও মতের সংঘাত এড়াতে নম্রতা দরকার।",
    ],
    vashya: [
      "বশ্য সম্পূর্ণ — পরস্পরের প্রতি স্বাভাবিক আকর্ষণ ও প্রভাব।",
      "বশ্য আংশিক — আকর্ষণ আছে, তবে মাঝে মাঝে কর্তৃত্ব নিয়ে টানাপোড়েন।",
      "বশ্য মেলেনি — একে অপরকে বুঝতে সময় লাগবে।",
    ],
    tara: [
      "তারা শুভ — একে অপরের ভাগ্য ও স্বাস্থ্যের পক্ষে মঙ্গলজনক।",
      "তারা একদিক থেকে শুভ — মিশ্র ফল।",
      "তারা অশুভ — স্বাস্থ্য ও ভাগ্যে সতর্কতা প্রয়োজন।",
    ],
    yoni: [
      "যোনি একই/মিত্র — শারীরিক ও স্বভাবগত গভীর সামঞ্জস্য।",
      "যোনি মধ্যম — স্বভাবে কিছু পার্থক্য থাকলেও মানিয়ে নেওয়া যায়।",
      "যোনি শত্রু — স্বভাবে বিরোধ, ধৈর্য ও বোঝাপড়া জরুরি।",
    ],
    maitri: [
      "রাশিপতিরা মিত্র — চিন্তাধারা ও মানসিকতায় চমৎকার মিল।",
      "রাশিপতিদের সম্পর্ক মধ্যম — মতের মিল আংশিক।",
      "রাশিপতিরা শত্রু — মানসিক দূরত্ব হতে পারে, খোলাখুলি আলোচনা দরকার।",
    ],
    gana: [
      "গণ মিলেছে — মেজাজ ও জীবনযাত্রায় সামঞ্জস্য।",
      "গণ আংশিক — মেজাজে সামান্য পার্থক্য।",
      "গণ বিরোধ (রাক্ষস-দেব/মনুষ্য) — রাগ ও অহং থেকে সংঘাত সম্ভব।",
    ],
    bhakoot: [
      "ভকূট শুভ — পারিবারিক সুখ, অর্থ ও সন্তান বিষয়ে শুভ।",
      "",
      "ভকূট দোষ — আর্থিক টানাপোড়েন বা পারিবারিক অশান্তির ইঙ্গিত।",
    ],
    nadi: [
      "নাড়ী ভিন্ন — স্বাস্থ্য ও বংশধারার পক্ষে শুভ।",
      "",
      "নাড়ী দোষ — শাস্ত্রে সবচেয়ে গুরুত্বপূর্ণ দোষ; প্রতিকার ও বিশেষজ্ঞ পরামর্শ আবশ্যক।",
    ],
  };
  const e = E[k.key];
  if (!e) return "";
  return full ? e[0] : zero ? e[2] : e[1] || e[0];
}

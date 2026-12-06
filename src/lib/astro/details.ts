// Extra details for the reading: nakshatra, bhava table, gochar, upcoming
// periods, gemstones / lucky factors, name syllables.
import { NAKSHATRA_BN, PLANET_BN, RASHI_BN, RASHI_LORD, VAAR_BN, type PlanetId } from "./constants";
import { norm360, toBn } from "./bn";
import { aspectors, occupants, row, houseLord } from "./analysis";
import { vimshottariAntardashas, type DashaPeriod } from "./dasha";
import { BHAVA } from "./texts";
import type { KundaliResult } from "./types";

export const NAKSHATRA_INFO: { deity: string; symbol: string; nature: string; text: string }[] = [
  { deity: "অশ্বিনীকুমার", symbol: "অশ্বমুখ", nature: "লঘু (ক্ষিপ্র)", text: "দ্রুতগতি, উদ্যমী ও আরোগ্যদায়ী স্বভাব; চিকিৎসা ও নতুন উদ্যোগে সাফল্য।" },
  { deity: "যম", symbol: "যোনি", nature: "উগ্র", text: "দায়িত্বশীল, দৃঢ়চেতা ও সংযমী; জীবনে বড় পরিবর্তন সামলানোর ক্ষমতা।" },
  { deity: "অগ্নি", symbol: "ক্ষুর / অগ্নিশিখা", nature: "মিশ্র", text: "তীক্ষ্ণ বুদ্ধি, স্পষ্টবাদী ও শুদ্ধতাপ্রিয়; নেতৃত্বগুণ।" },
  { deity: "ব্রহ্মা", symbol: "রথ", nature: "ধ্রুব (স্থির)", text: "সৃজনশীল, আকর্ষণীয় ও ঐশ্বর্যপ্রিয়; শিল্প ও কৃষিতে সাফল্য।" },
  { deity: "সোম (চন্দ্র)", symbol: "হরিণের মাথা", nature: "মৃদু", text: "অনুসন্ধিৎসু, ভ্রমণপ্রিয় ও কোমল স্বভাব; গবেষণায় আগ্রহ।" },
  { deity: "রুদ্র", symbol: "অশ্রুবিন্দু", nature: "তীক্ষ্ণ", text: "আবেগপ্রবণ ও পরিবর্তনশীল; সংকট থেকে নতুন করে গড়ে তোলার ক্ষমতা।" },
  { deity: "অদিতি", symbol: "তূণীর", nature: "চর", text: "আশাবাদী, উদার ও ক্ষমাশীল; বারবার উঠে দাঁড়ানোর শক্তি।" },
  { deity: "বৃহস্পতি", symbol: "পদ্ম / গাভীর বাঁট", nature: "লঘু", text: "পোষক, ধার্মিক ও সহায়ক; সবচেয়ে শুভ নক্ষত্রের অন্যতম।" },
  { deity: "নাগ", symbol: "কুণ্ডলী সাপ", nature: "তীক্ষ্ণ", text: "গভীর, কৌশলী ও অন্তর্দৃষ্টিসম্পন্ন; গুপ্তবিদ্যায় আগ্রহ।" },
  { deity: "পিতৃগণ", symbol: "রাজসিংহাসন", nature: "উগ্র", text: "মর্যাদাসম্পন্ন, ঐতিহ্যপ্রিয় ও নেতৃত্বগুণী; পূর্বপুরুষের আশীর্বাদ।" },
  { deity: "ভগ", symbol: "খাটের সামনের পায়া", nature: "উগ্র", text: "আনন্দপ্রিয়, সৃজনশীল ও প্রেমময়; শিল্পকলায় প্রতিভা।" },
  { deity: "অর্যমা", symbol: "খাটের পেছনের পায়া", nature: "ধ্রুব", text: "দানশীল, বন্ধুত্বপূর্ণ ও চুক্তিতে বিশ্বস্ত; স্থায়ী সম্পর্ক।" },
  { deity: "সবিতা (সূর্য)", symbol: "হাত", nature: "লঘু", text: "দক্ষ হাতের কাজ, পরিশ্রমী ও রসিক; কারিগরি দক্ষতা।" },
  { deity: "বিশ্বকর্মা", symbol: "উজ্জ্বল মণি", nature: "মৃদু", text: "শিল্পী, নির্মাতা ও সৌন্দর্যপ্রিয়; নকশা ও স্থাপত্যে দক্ষ।" },
  { deity: "বায়ু", symbol: "বাতাসে দোলা চারা", nature: "চর", text: "স্বাধীনচেতা, নমনীয় ও ব্যবসাবুদ্ধিসম্পন্ন।" },
  { deity: "ইন্দ্রাগ্নি", symbol: "তোরণ", nature: "মিশ্র", text: "লক্ষ্যনিষ্ঠ, উচ্চাকাঙ্ক্ষী ও অধ্যবসায়ী।" },
  { deity: "মিত্র", symbol: "পদ্ম", nature: "মৃদু", text: "বন্ধুবৎসল, ভক্তিপরায়ণ ও সংগঠক; বিদেশে সাফল্য।" },
  { deity: "ইন্দ্র", symbol: "কর্ণকুণ্ডল / ছাতা", nature: "তীক্ষ্ণ", text: "নেতৃত্ব, রক্ষাকর্তা ও দায়িত্বশীল; জ্যেষ্ঠের মর্যাদা।" },
  { deity: "নিঋতি", symbol: "শিকড়ের গুচ্ছ", nature: "তীক্ষ্ণ", text: "গবেষক, মূল সত্যের সন্ধানী; আধ্যাত্মিক রূপান্তর।" },
  { deity: "অপ্ (জল)", symbol: "হাতপাখা", nature: "উগ্র", text: "অপরাজেয় মনোবল, উৎসাহী ও প্রভাবশালী।" },
  { deity: "বিশ্বদেব", symbol: "হাতির দাঁত", nature: "ধ্রুব", text: "নীতিবান, সৎ ও স্থায়ী জয়ের অধিকারী।" },
  { deity: "বিষ্ণু", symbol: "কান / তিন পদচিহ্ন", nature: "চর", text: "মনোযোগী শ্রোতা, জ্ঞানী ও শিক্ষাপ্রিয়; সুনাম।" },
  { deity: "অষ্টবসু", symbol: "ঢোল (মৃদঙ্গ)", nature: "চর", text: "সমৃদ্ধি, সংগীতপ্রেম ও উদারতা।" },
  { deity: "বরুণ", symbol: "শূন্য বৃত্ত", nature: "চর", text: "আরোগ্যদায়ী, রহস্যময় ও স্বাধীন চিন্তাবিদ।" },
  { deity: "অজ একপাদ", symbol: "খাটের সামনের পায়া", nature: "উগ্র", text: "আদর্শবাদী, তীব্র ও ত্যাগী মনোভাব।" },
  { deity: "অহির্বুধ্ন্য", symbol: "খাটের পেছনের পায়া", nature: "ধ্রুব", text: "গভীর জ্ঞানী, শান্ত ও সংযমী; আধ্যাত্মিক উন্নতি।" },
  { deity: "পূষা", symbol: "মাছ / ঢোল", nature: "মৃদু", text: "দয়ালু, পথপ্রদর্শক ও ভ্রমণপ্রিয়; শুভ সমাপ্তি।" },
];

/** অবকহড়া চক্র — first syllable for the name by nakshatra pada. */
export const NAME_SYLLABLES: string[][] = [
  ["চু", "চে", "চো", "লা"], ["লি", "লু", "লে", "লো"], ["অ", "ই", "উ", "এ"], ["ও", "বা", "বি", "বু"],
  ["বে", "বো", "কা", "কি"], ["কু", "ঘ", "ঙ", "ছ"], ["কে", "কো", "হা", "হি"], ["হু", "হে", "হো", "ডা"],
  ["ডি", "ডু", "ডে", "ডো"], ["মা", "মি", "মু", "মে"], ["মো", "টা", "টি", "টু"], ["টে", "টো", "পা", "পি"],
  ["পু", "ষ", "ণ", "ঠ"], ["পে", "পো", "রা", "রি"], ["রু", "রে", "রো", "তা"], ["তি", "তু", "তে", "তো"],
  ["না", "নি", "নু", "নে"], ["নো", "যা", "যি", "যু"], ["যে", "যো", "ভা", "ভি"], ["ভু", "ধা", "ফা", "ঢা"],
  ["ভে", "ভো", "জা", "জি"], ["খি", "খু", "খে", "খো"], ["গা", "গি", "গু", "গে"], ["গো", "সা", "সি", "সু"],
  ["সে", "সো", "দা", "দি"], ["দু", "থ", "ঝ", "ঞ"], ["দে", "দো", "চা", "চি"],
];

export const GEM: Record<PlanetId, string> = {
  sun: "চুনি (মানিক্য)",
  moon: "মুক্তা",
  mars: "প্রবাল (রক্তপ্রবাল)",
  mercury: "পান্না",
  jupiter: "পোখরাজ (পুষ্পরাগ)",
  venus: "হীরা / সাদা পোখরাজ",
  saturn: "নীলা (ইন্দ্রনীল)",
  rahu: "গোমেদ",
  ketu: "বৈদূর্য (ক্যাটস আই)",
};
const COLOR: Record<PlanetId, string> = {
  sun: "লাল ও কমলা", moon: "সাদা ও রুপালি", mars: "লাল", mercury: "সবুজ", jupiter: "হলুদ",
  venus: "সাদা ও গোলাপি", saturn: "নীল ও কালো", rahu: "ধূসর", ketu: "বাদামি",
};
const NUMBER: Record<PlanetId, number> = { sun: 1, moon: 2, jupiter: 3, rahu: 4, mercury: 5, venus: 6, ketu: 7, saturn: 8, mars: 9 };
const DAY: Record<PlanetId, number> = { sun: 0, moon: 1, mars: 2, mercury: 3, jupiter: 4, venus: 5, saturn: 6, rahu: 6, ketu: 2 };
const DEITY: Record<PlanetId, string> = {
  sun: "সূর্যদেব", moon: "শিব", mars: "হনুমান / কার্তিক", mercury: "বিষ্ণু", jupiter: "বৃহস্পতি / বিষ্ণু",
  venus: "লক্ষ্মী", saturn: "শনিদেব / হনুমান", rahu: "দুর্গা", ketu: "গণেশ",
};
const FINGER: Record<PlanetId, string> = {
  sun: "অনামিকা", moon: "কনিষ্ঠা", mars: "অনামিকা", mercury: "কনিষ্ঠা", jupiter: "তর্জনী",
  venus: "মধ্যমা/অনামিকা", saturn: "মধ্যমা", rahu: "মধ্যমা", ketu: "অনামিকা",
};

export interface LuckyInfo {
  lagnaLord: PlanetId;
  gems: { planet: PlanetId; gem: string; role: string; finger: string }[];
  colors: string;
  numbers: string;
  days: string;
  deity: string;
  nameSyllables: string;
  avoid: string;
}

export function luckyInfo(r: KundaliResult): LuckyInfo {
  const ll = houseLord(r, 1);
  const l5 = houseLord(r, 5);
  const l9 = houseLord(r, 9);
  const gems = [
    { planet: ll, role: "লগ্নপতি (জীবনরত্ন)" },
    { planet: l5, role: "পঞ্চমপতি (বিদ্যা-বুদ্ধি)" },
    { planet: l9, role: "নবমপতি (ভাগ্যরত্ন)" },
  ]
    .filter((g, i, a) => a.findIndex((x) => x.planet === g.planet) === i)
    .map((g) => ({ ...g, gem: GEM[g.planet], finger: FINGER[g.planet] }));
  const maleficLords = [6, 8, 12].map((h) => houseLord(r, h)).filter((p) => ![ll, l5, l9].includes(p));
  const uniq = [...new Set([ll, l5, l9])];
  const moon = row(r, "moon");
  return {
    lagnaLord: ll,
    gems,
    colors: uniq.map((p) => COLOR[p]).join(", "),
    numbers: uniq.map((p) => toBn(NUMBER[p])).join(", "),
    days: [...new Set(uniq.map((p) => VAAR_BN[DAY[p]]))].join(", "),
    deity: DEITY[ll],
    nameSyllables: `${NAME_SYLLABLES[moon.nakshatra][moon.pada - 1]} (${NAKSHATRA_BN[moon.nakshatra]} ${toBn(moon.pada)} পদ) — নক্ষত্রের অন্য পদ: ${NAME_SYLLABLES[moon.nakshatra].join(", ")}`,
    avoid: maleficLords.length ? `${[...new Set(maleficLords)].map((p) => GEM[p]).join(", ")} — ষষ্ঠ/অষ্টম/দ্বাদশপতির রত্ন পরামর্শ ছাড়া ধারণ করবেন না।` : "—",
  };
}

export interface BhavaRow {
  house: number;
  name: string;
  area: string;
  sign: number;
  lord: PlanetId;
  lordHouse: number;
  occupants: PlanetId[];
  aspectedBy: PlanetId[];
  text: string;
}

export function bhavaTable(r: KundaliResult): BhavaRow[] {
  return Array.from({ length: 12 }, (_, i) => {
    const house = i + 1;
    const sign = (r.lagna.rashi + i) % 12;
    const lord = RASHI_LORD[sign];
    const lp = row(r, lord);
    const occ = occupants(r, house);
    const asp = aspectors(r, house).filter((p) => !occ.includes(p));
    const parts = [
      `${BHAVA[i].name}ে ${RASHI_BN[sign]} রাশি; অধিপতি ${PLANET_BN[lord]} ${toBn(lp.house)} ভাবে (${BHAVA[lp.house - 1].area.split(",")[0]})।`,
    ];
    if (lp.house === house) parts.push("ভাবপতি নিজ ভাবে — এই ভাব শক্তিশালী।");
    else if ([6, 8, 12].includes(lp.house) && ![6, 8, 12].includes(house)) parts.push("ভাবপতি দুঃস্থানে — এই ভাবের ফলে বাধা আসতে পারে।");
    else if ([1, 4, 5, 7, 9, 10].includes(lp.house)) parts.push("ভাবপতি কেন্দ্র/ত্রিকোণে — শুভ ফল।");
    if (occ.length) parts.push(`ভাবস্থ গ্রহ: ${occ.map((p) => PLANET_BN[p]).join(", ")}।`);
    if (asp.length) parts.push(`দৃষ্টি: ${asp.map((p) => PLANET_BN[p]).join(", ")}।`);
    return { house, name: BHAVA[i].name, area: BHAVA[i].area, sign, lord, lordHouse: lp.house, occupants: occ, aspectedBy: asp, text: parts.join(" ") };
  });
}

export interface GocharRow {
  planet: PlanetId;
  sign: number;
  fromMoon: number;
  good: boolean;
  text: string;
}

export function gochar(r: KundaliResult): GocharRow[] {
  const moon = row(r, "moon");
  const GOOD: Partial<Record<PlanetId, number[]>> = {
    jupiter: [2, 5, 7, 9, 11],
    saturn: [3, 6, 11],
    rahu: [3, 6, 11],
  };
  const MEANING: Record<number, string> = {
    1: "শরীর ও মনে চাপ", 2: "অর্থ ও পরিবারে প্রভাব", 3: "সাহস ও সাফল্য", 4: "গৃহ ও মানসিক শান্তিতে প্রভাব",
    5: "বুদ্ধি, সন্তান ও প্রেমে প্রভাব", 6: "শত্রুজয় ও রোগমুক্তি", 7: "দাম্পত্য ও অংশীদারিত্বে প্রভাব", 8: "আকস্মিক বাধা",
    9: "ভাগ্য ও ধর্মে প্রভাব", 10: "কর্মক্ষেত্রে পরিবর্তন", 11: "লাভ ও ইচ্ছাপূরণ", 12: "ব্যয় ও দূরযাত্রা",
  };
  return (["jupiter", "saturn", "rahu"] as PlanetId[]).map((p) => {
    const lon = p === "jupiter" ? r.transit.jupiter : p === "saturn" ? r.transit.saturn : r.transit.rahu;
    const sign = Math.floor(norm360(lon) / 30);
    const fromMoon = ((sign - moon.rashi + 12) % 12) + 1;
    const good = GOOD[p]!.includes(fromMoon);
    return {
      planet: p,
      sign,
      fromMoon,
      good,
      text: `গোচরে ${PLANET_BN[p]} ${RASHI_BN[sign]} রাশিতে — জন্মরাশি থেকে ${toBn(fromMoon)}ম স্থানে: ${MEANING[fromMoon]}। ${good ? "এই গোচর শুভ ফলদায়ক।" : "এই গোচরে সতর্কতা ও ধৈর্য প্রয়োজন।"}`,
    };
  });
}

export interface UpcomingPeriod {
  md: PlanetId;
  ad: PlanetId;
  startJd: number;
  endJd: number;
  text: string;
  current: boolean;
}

/** Current and next antardashas (about the next 8 sub-periods). */
export function upcomingPeriods(r: KundaliResult, jdNow: number, count = 8): UpcomingPeriod[] {
  const out: UpcomingPeriod[] = [];
  for (const m of r.vimshottari.periods) {
    if (m.endJd <= jdNow) continue;
    const md: DashaPeriod = { lord: m.lord, years: m.years, startJd: m.startJd, endJd: m.endJd };
    for (const a of vimshottariAntardashas(md)) {
      if (a.endJd <= jdNow) continue;
      const ap = row(r, a.lord);
      const mp = row(r, md.lord);
      const sameAxis = ap.house === mp.house;
      const rel = ((ap.house - mp.house + 12) % 12) + 1;
      const harmony = [1, 5, 9, 3, 11, 4, 10, 7].includes(rel) ? "মহাদশাপতির সাথে সামঞ্জস্যপূর্ণ" : "মহাদশাপতি থেকে ৬/৮/১২ স্থানে — কিছু বাধা সম্ভব";
      out.push({
        md: md.lord,
        ad: a.lord,
        startJd: a.startJd,
        endJd: a.endJd,
        current: a.startJd <= jdNow,
        text: `${PLANET_BN[a.lord]} ${toBn(ap.house)} ভাবে আছেন — ${BHAVA[ap.house - 1].area} বিষয়ে ঘটনা। ${sameAxis ? "মহাদশাপতির সাথে একই ভাবে — ফল প্রবল।" : harmony + "।"}${ap.dignity === "উচ্চ" || ap.dignity === "স্বক্ষেত্র" || ap.dignity === "মূলত্রিকোণ" ? " অন্তর্দশাপতি বলবান — শুভ ফলের সম্ভাবনা বেশি।" : ap.dignity === "নীচ" ? " অন্তর্দশাপতি নীচস্থ — সাবধানে চলুন।" : ""}`,
      });
      if (out.length >= count) return out;
    }
  }
  return out;
}

// Bengali names and classical Jyotish lookup tables.
// Index conventions: rashi 0 = Mesha (Aries) … 11 = Meena (Pisces);
// nakshatra 0 = Ashwini … 26 = Revati.

export type PlanetId =
  | "sun"
  | "moon"
  | "mars"
  | "mercury"
  | "jupiter"
  | "venus"
  | "saturn"
  | "rahu"
  | "ketu";

export const PLANETS: PlanetId[] = [
  "sun",
  "moon",
  "mars",
  "mercury",
  "jupiter",
  "venus",
  "saturn",
  "rahu",
  "ketu",
];

export const PLANET_BN: Record<PlanetId, string> = {
  sun: "রবি",
  moon: "চন্দ্র",
  mars: "মঙ্গল",
  mercury: "বুধ",
  jupiter: "বৃহস্পতি",
  venus: "শুক্র",
  saturn: "শনি",
  rahu: "রাহু",
  ketu: "কেতু",
};

/** Short labels used inside the chart (lagna is "ল"). */
export const PLANET_SHORT_BN: Record<PlanetId, string> = {
  sun: "র",
  moon: "চ",
  mars: "ম",
  mercury: "বু",
  jupiter: "বৃ",
  venus: "শু",
  saturn: "শ",
  rahu: "রা",
  ketu: "কে",
};

/** Possessive form used in prose, e.g. "চন্দ্রের দশা". */
export const PLANET_POSSESSIVE_BN: Record<PlanetId, string> = {
  sun: "রবির",
  moon: "চন্দ্রের",
  mars: "মঙ্গলের",
  mercury: "বুধের",
  jupiter: "বৃহস্পতির",
  venus: "শুক্রের",
  saturn: "শনির",
  rahu: "রাহুর",
  ketu: "কেতুর",
};

export const RASHI_BN = [
  "মেষ",
  "বৃষ",
  "মিথুন",
  "কর্কট",
  "সিংহ",
  "কন্যা",
  "তুলা",
  "বৃশ্চিক",
  "ধনু",
  "মকর",
  "কুম্ভ",
  "মীন",
];

export const RASHI_LORD: PlanetId[] = [
  "mars",
  "venus",
  "mercury",
  "moon",
  "sun",
  "mercury",
  "venus",
  "mars",
  "jupiter",
  "saturn",
  "saturn",
  "jupiter",
];

export const NAKSHATRA_BN = [
  "অশ্বিনী",
  "ভরণী",
  "কৃত্তিকা",
  "রোহিণী",
  "মৃগশিরা",
  "আর্দ্রা",
  "পুনর্বসু",
  "পুষ্যা",
  "অশ্লেষা",
  "মঘা",
  "পূর্বফাল্গুনী",
  "উত্তরফাল্গুনী",
  "হস্তা",
  "চিত্রা",
  "স্বাতী",
  "বিশাখা",
  "অনুরাধা",
  "জ্যেষ্ঠা",
  "মূলা",
  "পূর্বাষাঢ়া",
  "উত্তরাষাঢ়া",
  "শ্রবণা",
  "ধনিষ্ঠা",
  "শতভিষা",
  "পূর্বভাদ্রপদ",
  "উত্তরভাদ্রপদ",
  "রেবতী",
];

/** Vimshottari order; also nakshatra lords (nakshatra i → VIM_ORDER[i % 9]). */
export const VIMSHOTTARI_ORDER: PlanetId[] = [
  "ketu",
  "venus",
  "sun",
  "moon",
  "mars",
  "rahu",
  "jupiter",
  "saturn",
  "mercury",
];

export const VIMSHOTTARI_YEARS: Record<PlanetId, number> = {
  ketu: 7,
  venus: 20,
  sun: 6,
  moon: 10,
  mars: 7,
  rahu: 18,
  jupiter: 16,
  saturn: 19,
  mercury: 17,
};

export function nakshatraLord(nak: number): PlanetId {
  return VIMSHOTTARI_ORDER[nak % 9];
}

/** Ashtottari (108-year) dasha: order and years. Ketu has no dasha here. */
export const ASHTOTTARI_ORDER: PlanetId[] = [
  "sun",
  "moon",
  "mars",
  "mercury",
  "saturn",
  "jupiter",
  "rahu",
  "venus",
];

export const ASHTOTTARI_YEARS: Partial<Record<PlanetId, number>> = {
  sun: 6,
  moon: 15,
  mars: 8,
  mercury: 17,
  saturn: 10,
  jupiter: 19,
  rahu: 12,
  venus: 21,
};

/**
 * Sidereal arc (degrees) where each Ashtottari lord's group begins.
 * Groups are contiguous: Sun from Ardra (66°40'), Moon from Magha (120°),
 * Mars from Hasta (160°), Mercury from Anuradha (213°20'), Saturn from
 * Purvashadha (253°20', includes Abhijit), Jupiter from Dhanishta (293°20'),
 * Rahu from Uttarabhadra (333°20'), Venus from Krittika (26°40').
 */
export const ASHTOTTARI_GROUP_START: Partial<Record<PlanetId, number>> = {
  sun: 66 + 2 / 3,
  moon: 120,
  mars: 160,
  mercury: 213 + 1 / 3,
  saturn: 253 + 1 / 3,
  jupiter: 293 + 1 / 3,
  rahu: 333 + 1 / 3,
  venus: 26 + 2 / 3,
};

export const TITHI_BN = [
  "প্রতিপদ",
  "দ্বিতীয়া",
  "তৃতীয়া",
  "চতুর্থী",
  "পঞ্চমী",
  "ষষ্ঠী",
  "সপ্তমী",
  "অষ্টমী",
  "নবমী",
  "দশমী",
  "একাদশী",
  "দ্বাদশী",
  "ত্রয়োদশী",
  "চতুর্দশী",
];

export const YOGA_BN = [
  "বিষ্কম্ভ",
  "প্রীতি",
  "আয়ুষ্মান",
  "সৌভাগ্য",
  "শোভন",
  "অতিগণ্ড",
  "সুকর্মা",
  "ধৃতি",
  "শূল",
  "গণ্ড",
  "বৃদ্ধি",
  "ধ্রুব",
  "ব্যাঘাত",
  "হর্ষণ",
  "বজ্র",
  "সিদ্ধি",
  "ব্যতীপাত",
  "বরীয়ান",
  "পরিঘ",
  "শিব",
  "সিদ্ধ",
  "সাধ্য",
  "শুভ",
  "শুক্ল",
  "ব্রহ্ম",
  "ঐন্দ্র",
  "বৈধৃতি",
];

export const KARANA_MOVABLE_BN = [
  "বব",
  "বালব",
  "কৌলব",
  "তৈতিল",
  "গর",
  "বণিজ",
  "বিষ্টি",
];

export const VAAR_BN = [
  "রবিবার",
  "সোমবার",
  "মঙ্গলবার",
  "বুধবার",
  "বৃহস্পতিবার",
  "শুক্রবার",
  "শনিবার",
];

export const BENGALI_MONTH_BN = [
  "বৈশাখ",
  "জ্যৈষ্ঠ",
  "আষাঢ়",
  "শ্রাবণ",
  "ভাদ্র",
  "আশ্বিন",
  "কার্তিক",
  "অগ্রহায়ণ",
  "পৌষ",
  "মাঘ",
  "ফাল্গুন",
  "চৈত্র",
];

export const GREGORIAN_MONTH_BN = [
  "জানুয়ারি",
  "ফেব্রুয়ারি",
  "মার্চ",
  "এপ্রিল",
  "মে",
  "জুন",
  "জুলাই",
  "আগস্ট",
  "সেপ্টেম্বর",
  "অক্টোবর",
  "নভেম্বর",
  "ডিসেম্বর",
];

// ---- Moon-nakshatra / moon-rashi based attributes (koota tables) ----

export const GANA_BN = ["দেব", "মনুষ্য", "রাক্ষস"];
/** 0 = Deva, 1 = Manushya, 2 = Rakshasa, indexed by nakshatra. */
export const NAKSHATRA_GANA = [
  0, 1, 2, 1, 0, 1, 0, 0, 2, 2, 1, 1, 0, 2, 0, 2, 0, 2, 2, 1, 1, 0, 2, 2, 1, 1,
  0,
];

export const NADI_BN = ["আদ্য", "মধ্য", "অন্ত্য"];
/** 0 = Adi, 1 = Madhya, 2 = Antya, indexed by nakshatra. */
export const NAKSHATRA_NADI = [
  0, 1, 2, 2, 1, 0, 0, 1, 2, 2, 1, 0, 0, 1, 2, 2, 1, 0, 0, 1, 2, 2, 1, 0, 0, 1,
  2,
];

export const NAKSHATRA_YONI_BN = [
  "অশ্ব",
  "গজ",
  "মেষ",
  "সর্প",
  "সর্প",
  "শ্বান",
  "মার্জার",
  "মেষ",
  "মার্জার",
  "মূষিক",
  "মূষিক",
  "গো",
  "মহিষ",
  "ব্যাঘ্র",
  "মহিষ",
  "ব্যাঘ্র",
  "মৃগ",
  "মৃগ",
  "শ্বান",
  "বানর",
  "নকুল",
  "বানর",
  "সিংহ",
  "অশ্ব",
  "সিংহ",
  "গো",
  "গজ",
];

/** Varna by moon rashi. */
export const RASHI_VARNA_BN = [
  "ক্ষত্রিয়",
  "বৈশ্য",
  "শূদ্র",
  "বিপ্র",
  "ক্ষত্রিয়",
  "বৈশ্য",
  "শূদ্র",
  "বিপ্র",
  "ক্ষত্রিয়",
  "বৈশ্য",
  "শূদ্র",
  "বিপ্র",
];

/** Vashya by moon rashi (Dhanu/Makara split at 15°). */
export function vashyaBn(rashi: number, degInSign: number): string {
  switch (rashi) {
    case 0:
    case 1:
      return "চতুষ্পদ";
    case 2:
    case 5:
    case 6:
    case 10:
      return "নর";
    case 3:
    case 11:
      return "জলচর";
    case 4:
      return "বনচর";
    case 7:
      return "কীট";
    case 8:
      return degInSign < 15 ? "নর" : "চতুষ্পদ";
    case 9:
      return degInSign < 15 ? "চতুষ্পদ" : "জলচর";
    default:
      return "";
  }
}

// ---- Planetary dignity ----

export const EXALTATION_SIGN: Partial<Record<PlanetId, number>> = {
  sun: 0,
  moon: 1,
  mars: 9,
  mercury: 5,
  jupiter: 3,
  venus: 11,
  saturn: 6,
  rahu: 1,
  ketu: 7,
};

export const OWN_SIGNS: Partial<Record<PlanetId, number[]>> = {
  sun: [4],
  moon: [3],
  mars: [0, 7],
  mercury: [2, 5],
  jupiter: [8, 11],
  venus: [1, 6],
  saturn: [9, 10],
};

/** Moolatrikona sign and degree range [from, to). */
export const MOOLATRIKONA: Partial<Record<PlanetId, [number, number, number]>> =
  {
    sun: [4, 0, 20],
    moon: [1, 3, 30],
    mars: [0, 0, 12],
    mercury: [5, 15, 20],
    jupiter: [8, 0, 10],
    venus: [6, 0, 15],
    saturn: [10, 0, 20],
  };

/** Naisargika (natural) relationships: friends and enemies; rest neutral. */
export const NATURAL_FRIENDS: Partial<Record<PlanetId, PlanetId[]>> = {
  sun: ["moon", "mars", "jupiter"],
  moon: ["sun", "mercury"],
  mars: ["sun", "moon", "jupiter"],
  mercury: ["sun", "venus"],
  jupiter: ["sun", "moon", "mars"],
  venus: ["mercury", "saturn"],
  saturn: ["mercury", "venus"],
};
export const NATURAL_ENEMIES: Partial<Record<PlanetId, PlanetId[]>> = {
  sun: ["venus", "saturn"],
  moon: [],
  mars: ["mercury"],
  mercury: ["moon"],
  jupiter: ["mercury", "venus"],
  venus: ["sun", "moon"],
  saturn: ["sun", "moon", "mars"],
};

/** Combustion orbs from the Sun in degrees: [direct, retrograde]. */
export const COMBUSTION_ORB: Partial<Record<PlanetId, [number, number]>> = {
  moon: [12, 12],
  mars: [17, 17],
  mercury: [14, 12],
  jupiter: [11, 11],
  venus: [10, 8],
  saturn: [15, 15],
};

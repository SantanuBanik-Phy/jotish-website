import type { PlanetId } from "./constants";
import type { Dignity } from "./dignity";

export type Gender = "male" | "female";

export interface BirthInput {
  name: string;
  fatherName?: string;
  motherName?: string;
  gender: Gender;
  date: string; // YYYY-MM-DD (local civil date)
  time: string; // HH:mm 24h (local civil time)
  place: {
    name: string;
    lat: number;
    lon: number;
    timezone: string; // IANA
    utcOffsetMinutes?: number | null; // manual override
  };
}

export interface PlanetRow {
  id: PlanetId | "lagna";
  lon: number; // sidereal
  speed: number;
  rashi: number;
  degInSign: number;
  nakshatra: number;
  pada: number;
  nakshatraLord: PlanetId;
  retrograde: boolean;
  combust: boolean;
  dignity: Dignity;
  house: number; // 1-12, whole-sign from lagna
  navamsha: number; // D9 sign index
}

export interface DashaRow {
  lord: PlanetId;
  years: number;
  start: string; // ISO date (local)
  end: string;
  startJd: number;
  endJd: number;
}

export interface KundaliResult {
  input: BirthInput;
  meta: {
    jdUt: number;
    utcIso: string;
    utcOffsetMinutes: number;
    ayanamsa: number;
    ephemeris: "swiss" | "moshier";
    computedAt: string;
  };
  lagna: PlanetRow;
  planets: PlanetRow[];
  panchang: {
    tithi: { index: number; name: string; paksha: "শুক্ল" | "কৃষ্ণ" };
    nakshatra: { index: number; pada: number };
    yoga: { index: number; name: string };
    karana: { index: number; name: string };
    weekday: number; // 0 = Sunday, Hindu day (sunrise to sunrise)
    sunrise: string | null; // local ISO
    sunset: string | null;
    nextSunrise: string | null;
    dinmanDays: number | null;
    ratrimanDays: number | null;
    ishtakalDays: number | null; // birth time since sunrise
    hinduDate: string; // YYYY-MM-DD civil date of the sunrise
  };
  bengaliDate: {
    year: number; // বঙ্গাব্দ
    month: number; // 0 = বৈশাখ
    day: number;
    shaka: number; // শকাব্দ
    sankrantiIso: string;
  };
  moon: {
    rashi: number;
    rashiLord: PlanetId;
    gana: string;
    varna: string;
    yoni: string;
    nadi: string;
    vashya: string;
  };
  /** Sidereal positions at the moment of calculation (for gochar / sade sati). */
  transit: {
    jd: number;
    iso: string;
    saturn: number;
    jupiter: number;
    rahu: number;
  };
  vimshottari: { birthLord: PlanetId; balanceYears: number; periods: DashaRow[] };
  ashtottari: { birthLord: PlanetId; balanceYears: number; periods: DashaRow[] };
}

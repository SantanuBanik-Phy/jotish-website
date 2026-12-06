// Vimshottari and Ashtottari mahadasha computations (pure).
import {
  ASHTOTTARI_GROUP_START,
  ASHTOTTARI_ORDER,
  ASHTOTTARI_YEARS,
  VIMSHOTTARI_ORDER,
  VIMSHOTTARI_YEARS,
  type PlanetId,
} from "./constants";
import { norm360 } from "./bn";
import { NAK_SPAN, nakshatraOf } from "./panchang";

/** Length of a dasha year in days. 365.25 (Julian year) is the common convention. */
export const DASHA_YEAR_DAYS = 365.25;

export interface DashaPeriod {
  lord: PlanetId;
  years: number; // full length of the period
  startJd: number; // Julian day (UT)
  endJd: number;
}

export interface DashaResult {
  system: "vimshottari" | "ashtottari";
  birthLord: PlanetId;
  /** Years of the birth dasha still to run after birth. */
  balanceYears: number;
  periods: DashaPeriod[];
}

export function vimshottari(moonLon: number, birthJd: number): DashaResult {
  const nak = nakshatraOf(moonLon);
  const lord = nak.lord;
  const total = VIMSHOTTARI_YEARS[lord];
  const balanceYears = total * (1 - nak.traversed);
  const elapsedYears = total - balanceYears;
  let start = birthJd - elapsedYears * DASHA_YEAR_DAYS;
  const startIdx = VIMSHOTTARI_ORDER.indexOf(lord);
  const periods: DashaPeriod[] = [];
  for (let i = 0; i < 9; i++) {
    const l = VIMSHOTTARI_ORDER[(startIdx + i) % 9];
    const y = VIMSHOTTARI_YEARS[l];
    const end = start + y * DASHA_YEAR_DAYS;
    periods.push({ lord: l, years: y, startJd: start, endJd: end });
    start = end;
  }
  return { system: "vimshottari", birthLord: lord, balanceYears, periods };
}

/** Antardashas (bhuktis) of one Vimshottari mahadasha. */
export function vimshottariAntardashas(md: DashaPeriod): DashaPeriod[] {
  const startIdx = VIMSHOTTARI_ORDER.indexOf(md.lord);
  const out: DashaPeriod[] = [];
  let start = md.startJd;
  for (let i = 0; i < 9; i++) {
    const l = VIMSHOTTARI_ORDER[(startIdx + i) % 9];
    const y = (md.years * VIMSHOTTARI_YEARS[l]) / 120;
    const end = start + y * DASHA_YEAR_DAYS;
    out.push({ lord: l, years: y, startJd: start, endJd: end });
    start = end;
  }
  return out;
}

/** Which Ashtottari lord rules a sidereal moon longitude, and the group arc. */
export function ashtottariLordOf(moonLon: number): {
  lord: PlanetId;
  traversedFraction: number;
} {
  const l = norm360(moonLon);
  for (const lord of ASHTOTTARI_ORDER) {
    const start = ASHTOTTARI_GROUP_START[lord]!;
    const nIdx = ASHTOTTARI_ORDER.indexOf(lord);
    const next = ASHTOTTARI_ORDER[(nIdx + 1) % ASHTOTTARI_ORDER.length];
    const end = ASHTOTTARI_GROUP_START[next]!;
    const span = norm360(end - start) || 360;
    const off = norm360(l - start);
    if (off < span - 1e-12) {
      return { lord, traversedFraction: off / span };
    }
  }
  // Unreachable: groups cover the full circle.
  throw new Error("ashtottari: longitude not covered");
}

export function ashtottari(moonLon: number, birthJd: number): DashaResult {
  const { lord, traversedFraction } = ashtottariLordOf(moonLon);
  const total = ASHTOTTARI_YEARS[lord]!;
  const balanceYears = total * (1 - traversedFraction);
  let start = birthJd - (total - balanceYears) * DASHA_YEAR_DAYS;
  const startIdx = ASHTOTTARI_ORDER.indexOf(lord);
  const periods: DashaPeriod[] = [];
  for (let i = 0; i < ASHTOTTARI_ORDER.length; i++) {
    const l = ASHTOTTARI_ORDER[(startIdx + i) % ASHTOTTARI_ORDER.length];
    const y = ASHTOTTARI_YEARS[l]!;
    const end = start + y * DASHA_YEAR_DAYS;
    periods.push({ lord: l, years: y, startJd: start, endJd: end });
    start = end;
  }
  return { system: "ashtottari", birthLord: lord, balanceYears, periods };
}

// Exported for tests.
export { NAK_SPAN };

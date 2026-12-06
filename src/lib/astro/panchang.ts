// Pure panchang element computations from sidereal longitudes (degrees).
import {
  KARANA_MOVABLE_BN,
  NAKSHATRA_BN,
  TITHI_BN,
  YOGA_BN,
  nakshatraLord,
  type PlanetId,
} from "./constants";
import { norm360 } from "./bn";

export const NAK_SPAN = 360 / 27; // 13°20'
export const PADA_SPAN = NAK_SPAN / 4; // 3°20'

export interface NakshatraInfo {
  index: number; // 0-26
  name: string;
  pada: number; // 1-4
  lord: PlanetId;
  /** Fraction of the nakshatra already traversed, 0-1. */
  traversed: number;
}

export function nakshatraOf(lon: number): NakshatraInfo {
  const l = norm360(lon);
  const index = Math.min(26, Math.floor(l / NAK_SPAN));
  const within = l - index * NAK_SPAN;
  const pada = Math.min(4, Math.floor(within / PADA_SPAN) + 1);
  return {
    index,
    name: NAKSHATRA_BN[index],
    pada,
    lord: nakshatraLord(index),
    traversed: within / NAK_SPAN,
  };
}

export function rashiOf(lon: number): { index: number; degInSign: number } {
  const l = norm360(lon);
  const index = Math.min(11, Math.floor(l / 30));
  return { index, degInSign: l - index * 30 };
}

/** Navamsha (D9) sign index for a sidereal longitude. */
export function navamshaSign(lon: number): number {
  return Math.floor(norm360(lon) / (30 / 9)) % 12;
}

export interface TithiInfo {
  index: number; // 0-29 (0 = Shukla Pratipada, 14 = Purnima, 29 = Amavasya)
  name: string;
  paksha: "শুক্ল" | "কৃষ্ণ";
  /** Fraction of the tithi elapsed. */
  elapsed: number;
}

export function tithiOf(sunLon: number, moonLon: number): TithiInfo {
  const angle = norm360(moonLon - sunLon);
  const index = Math.min(29, Math.floor(angle / 12));
  const paksha = index < 15 ? "শুক্ল" : "কৃষ্ণ";
  let name: string;
  if (index === 14) name = "পূর্ণিমা";
  else if (index === 29) name = "অমাবস্যা";
  else name = TITHI_BN[index % 15];
  return { index, name, paksha, elapsed: (angle - index * 12) / 12 };
}

export function yogaOf(sunLon: number, moonLon: number): {
  index: number;
  name: string;
} {
  const index = Math.min(26, Math.floor(norm360(sunLon + moonLon) / NAK_SPAN));
  return { index, name: YOGA_BN[index] };
}

export function karanaOf(sunLon: number, moonLon: number): {
  index: number;
  name: string;
} {
  const index = Math.min(59, Math.floor(norm360(moonLon - sunLon) / 6));
  let name: string;
  if (index === 0) name = "কিংস্তুঘ্ন";
  else if (index === 57) name = "শকুনি";
  else if (index === 58) name = "চতুষ্পদ";
  else if (index === 59) name = "নাগ";
  else name = KARANA_MOVABLE_BN[(index - 1) % 7];
  return { index, name };
}

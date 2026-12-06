// Planetary dignity (অবস্থা) and combustion.
import {
  COMBUSTION_ORB,
  EXALTATION_SIGN,
  MOOLATRIKONA,
  NATURAL_ENEMIES,
  NATURAL_FRIENDS,
  OWN_SIGNS,
  RASHI_LORD,
  type PlanetId,
} from "./constants";
import { norm360 } from "./bn";

export type Dignity =
  | "উচ্চ"
  | "নীচ"
  | "মূলত্রিকোণ"
  | "স্বক্ষেত্র"
  | "মিত্রক্ষেত্র"
  | "সমক্ষেত্র"
  | "শত্রুক্ষেত্র"
  | "—";

export function dignityOf(
  planet: PlanetId,
  rashi: number,
  degInSign: number,
): Dignity {
  const ex = EXALTATION_SIGN[planet];
  if (ex !== undefined) {
    if (rashi === ex) {
      // Moon is exalted only in 0-3° Taurus, then moolatrikona.
      if (planet === "moon" && degInSign >= 3) return "মূলত্রিকোণ";
      // Mercury: exalted 0-15° Virgo, moolatrikona 15-20°, own sign 20-30°.
      if (planet === "mercury" && degInSign >= 15)
        return degInSign < 20 ? "মূলত্রিকোণ" : "স্বক্ষেত্র";
      return "উচ্চ";
    }
    if (rashi === (ex + 6) % 12) return "নীচ";
  }
  if (planet === "rahu" || planet === "ketu") return "—";
  const mt = MOOLATRIKONA[planet];
  if (mt && rashi === mt[0] && degInSign >= mt[1] && degInSign < mt[2])
    return "মূলত্রিকোণ";
  if (OWN_SIGNS[planet]?.includes(rashi)) return "স্বক্ষেত্র";
  const lord = RASHI_LORD[rashi];
  if (NATURAL_FRIENDS[planet]?.includes(lord)) return "মিত্রক্ষেত্র";
  if (NATURAL_ENEMIES[planet]?.includes(lord)) return "শত্রুক্ষেত্র";
  return "সমক্ষেত্র";
}

export function isCombust(
  planet: PlanetId,
  planetLon: number,
  sunLon: number,
  retrograde: boolean,
): boolean {
  const orb = COMBUSTION_ORB[planet];
  if (!orb) return false;
  const d = norm360(planetLon - sunLon);
  const dist = Math.min(d, 360 - d);
  return dist < (retrograde ? orb[1] : orb[0]);
}

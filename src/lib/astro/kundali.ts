// Main janmakundali computation (server side: uses the Swiss Ephemeris).
import {
  NAKSHATRA_GANA,
  NAKSHATRA_NADI,
  NAKSHATRA_YONI_BN,
  GANA_BN,
  NADI_BN,
  PLANETS,
  RASHI_LORD,
  RASHI_VARNA_BN,
  vashyaBn,
} from "./constants";
import { norm360 } from "./bn";
import { bengaliDateFromSankranti } from "./bengaliDate";
import { ashtottari, vimshottari, type DashaResult } from "./dasha";
import { dignityOf, isCombust } from "./dignity";
import {
  ayanamsa,
  ephemerisSource,
  nextSunEvent,
  siderealAscendant,
  siderealPosition,
} from "./ephemeris";
import {
  karanaOf,
  nakshatraOf,
  navamshaSign,
  rashiOf,
  tithiOf,
  yogaOf,
} from "./panchang";
import { jdFromMillis, jdToLocal, localToUt } from "./time";
import type { BirthInput, DashaRow, KundaliResult, PlanetRow } from "./types";

export function validateInput(input: BirthInput): string | null {
  if (!input || typeof input !== "object") return "ইনপুট পাওয়া যায়নি";
  if (!input.name?.trim()) return "নাম দিন";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date ?? "")) return "জন্ম তারিখ দিন";
  if (!/^\d{2}:\d{2}$/.test(input.time ?? "")) return "জন্ম সময় দিন";
  const p = input.place;
  if (!p) return "জন্মস্থান দিন";
  if (!Number.isFinite(p.lat) || Math.abs(p.lat) > 90) return "অক্ষাংশ সঠিক নয়";
  if (!Number.isFinite(p.lon) || Math.abs(p.lon) > 180)
    return "দ্রাঘিমাংশ সঠিক নয়";
  if (!p.timezone && (p.utcOffsetMinutes === undefined || p.utcOffsetMinutes === null))
    return "টাইমজোন দিন";
  const year = Number(input.date.slice(0, 4));
  if (year < 1800 || year > 2399) return "১৮০০ থেকে ২৩৯৯ সালের মধ্যে তারিখ দিন";
  return null;
}

/** Find the time the Sun's sidereal longitude last equalled target before jd. */
function lastSankrantiBefore(jd: number): { jd: number; sign: number } {
  const lon = siderealPosition(jd, "sun").lon;
  const sign = Math.floor(lon / 30);
  const target = sign * 30;
  let t = jd - norm360(lon - target) / 0.9856;
  for (let i = 0; i < 20; i++) {
    const p = siderealPosition(t, "sun");
    let diff = p.lon - target;
    if (diff > 180) diff -= 360;
    if (diff < -180) diff += 360;
    const dt = diff / p.speed;
    t -= dt;
    if (Math.abs(dt) < 1e-7) break;
  }
  return { jd: t, sign };
}

function buildRow(
  id: PlanetRow["id"],
  lon: number,
  speed: number,
  lagnaRashi: number,
  sunLon: number,
): PlanetRow {
  const { index: rashi, degInSign } = rashiOf(lon);
  const nak = nakshatraOf(lon);
  const retrograde =
    id === "rahu" || id === "ketu" ? true : id === "lagna" ? false : speed < 0;
  const isPlanet = id !== "lagna";
  return {
    id,
    lon,
    speed,
    rashi,
    degInSign,
    nakshatra: nak.index,
    pada: nak.pada,
    nakshatraLord: nak.lord,
    retrograde,
    combust: isPlanet && id !== "sun" ? isCombust(id, lon, sunLon, retrograde) : false,
    dignity: isPlanet ? dignityOf(id, rashi, degInSign) : "—",
    house: ((rashi - lagnaRashi + 12) % 12) + 1,
    navamsha: navamshaSign(lon),
  };
}

export function computeKundali(input: BirthInput, now: Date = new Date()): KundaliResult {
  const err = validateInput(input);
  if (err) throw new Error(err);
  const { place } = input;
  const tz = place.timezone || "UTC";
  const off = place.utcOffsetMinutes ?? null;

  const ut = localToUt({
    date: input.date,
    time: input.time,
    timezone: tz,
    utcOffsetMinutes: off,
  });
  const jd = ut.jdUt;
  const toLocal = (j: number) => jdToLocal(j, tz, off);
  const toLocalIso = (j: number | null) =>
    j === null ? null : toLocal(j).toISO({ includeOffset: true });

  // --- Positions ---
  const ascLon = siderealAscendant(jd, place.lat, place.lon);
  const lagnaRashi = rashiOf(ascLon).index;
  const sun = siderealPosition(jd, "sun");
  const lagna = buildRow("lagna", ascLon, 0, lagnaRashi, sun.lon);
  const planets = PLANETS.map((p) => {
    const pos = p === "sun" ? sun : siderealPosition(jd, p);
    return buildRow(p, pos.lon, pos.speed, lagnaRashi, sun.lon);
  });
  const moon = planets.find((p) => p.id === "moon")!;

  // --- Sunrise / sunset of the Hindu day containing the birth ---
  let sunrise = nextSunEvent(jd - 1.5, place.lat, place.lon, "rise");
  let nextSunrise: number | null = null;
  if (sunrise !== null) {
    for (let i = 0; i < 4; i++) {
      const n = nextSunEvent(sunrise + 0.01, place.lat, place.lon, "rise");
      if (n === null) break;
      if (n <= jd) sunrise = n;
      else {
        nextSunrise = n;
        break;
      }
    }
  }
  const sunset =
    sunrise !== null ? nextSunEvent(sunrise + 0.01, place.lat, place.lon, "set") : null;
  const dinman = sunrise !== null && sunset !== null ? sunset - sunrise : null;
  const ratriman =
    sunset !== null && nextSunrise !== null ? nextSunrise - sunset : null;
  const hinduDay = sunrise !== null ? toLocal(sunrise) : toLocal(jd);
  // If no sunrise could be computed (polar), fall back to the civil date.
  const hinduDayStart = hinduDay.startOf("day");

  // --- Panchang ---
  const tithi = tithiOf(sun.lon, moon.lon);
  const yoga = yogaOf(sun.lon, moon.lon);
  const karana = karanaOf(sun.lon, moon.lon);
  const weekday = hinduDayStart.weekday % 7; // luxon: 1 = Mon … 7 = Sun

  // --- Bengali date ---
  const midnightJd = jdFromMillis(hinduDayStart.toMillis());
  const sank = lastSankrantiBefore(midnightJd);
  const bd = bengaliDateFromSankranti({
    signIndex: sank.sign,
    sankrantiCivil: toLocal(sank.jd),
    hinduDay: hinduDayStart,
  });

  // --- Moon attributes ---
  const moonInfo = {
    rashi: moon.rashi,
    rashiLord: RASHI_LORD[moon.rashi],
    gana: GANA_BN[NAKSHATRA_GANA[moon.nakshatra]],
    varna: RASHI_VARNA_BN[moon.rashi],
    yoni: NAKSHATRA_YONI_BN[moon.nakshatra],
    nadi: NADI_BN[NAKSHATRA_NADI[moon.nakshatra]],
    vashya: vashyaBn(moon.rashi, moon.degInSign),
  };

  const toRows = (d: DashaResult): DashaRow[] =>
    d.periods.map((p) => ({
      lord: p.lord,
      years: p.years,
      start: toLocal(p.startJd).toISODate()!,
      end: toLocal(p.endJd).toISODate()!,
      startJd: p.startJd,
      endJd: p.endJd,
    }));
  const vim = vimshottari(moon.lon, jd);
  const ash = ashtottari(moon.lon, jd);

  return {
    input,
    meta: {
      jdUt: jd,
      utcIso: ut.utcIso,
      utcOffsetMinutes: ut.offsetMinutes,
      ayanamsa: ayanamsa(jd),
      ephemeris: ephemerisSource(),
      computedAt: new Date().toISOString(),
    },
    lagna,
    planets,
    panchang: {
      tithi: { index: tithi.index, name: tithi.name, paksha: tithi.paksha },
      nakshatra: { index: moon.nakshatra, pada: moon.pada },
      yoga,
      karana,
      weekday,
      sunrise: toLocalIso(sunrise),
      sunset: toLocalIso(sunset),
      nextSunrise: toLocalIso(nextSunrise),
      dinmanDays: dinman,
      ratrimanDays: ratriman,
      ishtakalDays: sunrise !== null ? jd - sunrise : null,
      hinduDate: hinduDayStart.toISODate()!,
    },
    bengaliDate: { ...bd, sankrantiIso: toLocal(sank.jd).toISO()! },
    moon: moonInfo,
    transit: (() => {
      const tj = jdFromMillis(now.getTime());
      return {
        jd: tj,
        iso: now.toISOString(),
        saturn: siderealPosition(tj, "saturn").lon,
        jupiter: siderealPosition(tj, "jupiter").lon,
        rahu: siderealPosition(tj, "rahu").lon,
      };
    })(),
    vimshottari: {
      birthLord: vim.birthLord,
      balanceYears: vim.balanceYears,
      periods: toRows(vim),
    },
    ashtottari: {
      birthLord: ash.birthLord,
      balanceYears: ash.balanceYears,
      periods: toRows(ash),
    },
  };
}

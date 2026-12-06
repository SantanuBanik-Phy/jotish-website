// Thin wrapper around the Swiss Ephemeris (sweph, Node native binding).
// Sidereal zodiac with Lahiri (Chitrapaksha) ayanamsa; true node for Rahu.
import path from "node:path";
import fs from "node:fs";
import sweph from "sweph";
import type { PlanetId } from "./constants";

const C = sweph.constants;

let initialised = false;
let usingSwissFiles = false;

export function initEphemeris(): void {
  if (initialised) return;
  const ephePath = path.join(process.cwd(), "ephe");
  usingSwissFiles = fs.existsSync(path.join(ephePath, "sepl_18.se1"));
  sweph.set_ephe_path(ephePath);
  sweph.set_sid_mode(C.SE_SIDM_LAHIRI, 0, 0);
  initialised = true;
}

/** Which ephemeris backs the numbers: Swiss data files or built-in Moshier. */
export function ephemerisSource(): "swiss" | "moshier" {
  initEphemeris();
  return usingSwissFiles ? "swiss" : "moshier";
}

function baseFlag(): number {
  return usingSwissFiles ? C.SEFLG_SWIEPH : C.SEFLG_MOSEPH;
}

const SE_ID: Record<Exclude<PlanetId, "ketu">, number> = {
  sun: C.SE_SUN,
  moon: C.SE_MOON,
  mars: C.SE_MARS,
  mercury: C.SE_MERCURY,
  jupiter: C.SE_JUPITER,
  venus: C.SE_VENUS,
  saturn: C.SE_SATURN,
  rahu: C.SE_TRUE_NODE,
};

export function julianDayUT(
  year: number,
  month: number,
  day: number,
  hourDecimal: number,
): number {
  return sweph.julday(year, month, day, hourDecimal, C.SE_GREG_CAL);
}

export interface BodyPosition {
  lon: number; // sidereal longitude, degrees
  speed: number; // degrees / day
}

export function siderealPosition(jdUt: number, planet: PlanetId): BodyPosition {
  initEphemeris();
  if (planet === "ketu") {
    const r = siderealPosition(jdUt, "rahu");
    return { lon: (r.lon + 180) % 360, speed: r.speed };
  }
  const res = sweph.calc_ut(
    jdUt,
    SE_ID[planet],
    baseFlag() | C.SEFLG_SIDEREAL | C.SEFLG_SPEED,
  );
  if (res.flag < 0) throw new Error(`Swiss Ephemeris error: ${res.error}`);
  return { lon: res.data[0], speed: res.data[3] };
}

/** Tropical longitude (for cross-checks only). */
export function tropicalLongitude(jdUt: number, planet: PlanetId): number {
  initEphemeris();
  if (planet === "ketu") return (tropicalLongitude(jdUt, "rahu") + 180) % 360;
  const res = sweph.calc_ut(jdUt, SE_ID[planet], baseFlag() | C.SEFLG_SPEED);
  if (res.flag < 0) throw new Error(`Swiss Ephemeris error: ${res.error}`);
  return res.data[0];
}

export function ayanamsa(jdUt: number): number {
  initEphemeris();
  const res = sweph.get_ayanamsa_ex_ut(jdUt, baseFlag());
  return res.data;
}

/** Sidereal ascendant (lagna) for a place. */
export function siderealAscendant(
  jdUt: number,
  lat: number,
  lon: number,
): number {
  initEphemeris();
  const res = sweph.houses_ex2(jdUt, C.SEFLG_SIDEREAL, lat, lon, "W");
  if (res.flag < 0) throw new Error(`Swiss Ephemeris houses error: ${res.error}`);
  return res.data.points[0];
}

/**
 * Next sunrise / sunset after jdUt (upper limb, standard refraction — the
 * convention used by Drik Panchang and most modern panjikas).
 * Returns null when the Sun does not rise/set (polar regions).
 */
export function nextSunEvent(
  jdUt: number,
  lat: number,
  lon: number,
  kind: "rise" | "set",
): number | null {
  initEphemeris();
  const res = sweph.rise_trans(
    jdUt,
    C.SE_SUN,
    null,
    baseFlag(),
    kind === "rise" ? C.SE_CALC_RISE : C.SE_CALC_SET,
    [lon, lat, 0],
    1013.25,
    15,
  );
  if (res.flag < 0 || res.flag === -2 || !res.data) return null;
  return res.data;
}

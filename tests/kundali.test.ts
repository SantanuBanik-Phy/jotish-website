// Integration tests against the Swiss Ephemeris, cross-checked with an
// independent ephemeris (astronomy-engine, MIT) and well-known charts.
import { describe, expect, it } from "vitest";
import * as A from "astronomy-engine";
import { computeKundali } from "@/lib/astro/kundali";
import { tropicalLongitude, ayanamsa, siderealAscendant, ephemerisSource } from "@/lib/astro/ephemeris";
import type { BirthInput } from "@/lib/astro/types";
import type { PlanetId } from "@/lib/astro/constants";
import { toDandaPala } from "@/lib/astro/bn";

const ARCMIN = 1 / 60;

function angDiff(a: number, b: number): number {
  const d = Math.abs(((a - b) % 360 + 540) % 360 - 180);
  return d;
}

const BIRTHS: Record<string, BirthInput> = {
  gandhi: {
    name: "Test 1869",
    gender: "male",
    date: "1869-10-02",
    time: "07:12",
    // Local mean time of Porbandar (69.61°E → +4h38m)
    place: { name: "Porbandar", lat: 21.6417, lon: 69.6093, timezone: "Asia/Kolkata", utcOffsetMinutes: 278 },
  },
  independence: {
    name: "India 1947",
    gender: "male",
    date: "1947-08-15",
    time: "00:00",
    place: { name: "New Delhi", lat: 28.6139, lon: 77.209, timezone: "Asia/Kolkata" },
  },
  sample: {
    name: "Sample 2023",
    gender: "female",
    date: "2023-12-25",
    time: "21:35",
    place: { name: "Satkhira", lat: 22.7185, lon: 89.0705, timezone: "Asia/Dhaka" },
  },
  newyork: {
    name: "NY 1985",
    gender: "male",
    date: "1985-07-04",
    time: "15:20",
    place: { name: "New York", lat: 40.7128, lon: -74.006, timezone: "America/New_York" },
  },
  kolkata1943: {
    name: "Kolkata war time",
    gender: "female",
    date: "1943-03-10",
    time: "05:45",
    place: { name: "Kolkata", lat: 22.5726, lon: 88.3639, timezone: "Asia/Kolkata" },
  },
};

const AE_BODY: Partial<Record<PlanetId, A.Body>> = {
  mars: A.Body.Mars,
  mercury: A.Body.Mercury,
  jupiter: A.Body.Jupiter,
  venus: A.Body.Venus,
  saturn: A.Body.Saturn,
};

/** Apparent geocentric ecliptic longitude of date from astronomy-engine. */
function aeTropical(planet: PlanetId, jdUt: number): number {
  const t = A.MakeTime(jdUt - 2451545.0);
  if (planet === "sun") return A.SunPosition(t).elon;
  if (planet === "moon") return A.EclipticGeoMoon(t).lon;
  const v = A.GeoVector(AE_BODY[planet]!, t, true);
  const ect = A.RotateVector(A.Rotation_EQJ_ECT(t), v);
  return A.SphereFromVector(ect).lon;
}

/** Independent tropical ascendant from apparent sidereal time. */
function aeAscendant(jdUt: number, lat: number, lon: number): number {
  const t = A.MakeTime(jdUt - 2451545.0);
  const ramc = ((A.SiderealTime(t) * 15 + lon) % 360) * (Math.PI / 180);
  const eps = A.e_tilt(t).tobl * (Math.PI / 180);
  const phi = lat * (Math.PI / 180);
  const asc = Math.atan2(Math.cos(ramc), -(Math.sin(ramc) * Math.cos(eps) + Math.tan(phi) * Math.sin(eps)));
  return ((asc * 180) / Math.PI + 360) % 360;
}

describe("ephemeris setup", () => {
  it("uses the Swiss data files", () => {
    expect(ephemerisSource()).toBe("swiss");
  });
  it("Lahiri ayanamsa at J2000 ≈ 23°51'", () => {
    expect(Math.abs(ayanamsa(2451545.0) - 23.853)).toBeLessThan(ARCMIN);
  });
});

describe.each(Object.entries(BIRTHS))("cross-check %s within 1 arc-minute", (_k, input) => {
  const r = computeKundali(input);
  const jd = r.meta.jdUt;
  for (const p of ["sun", "moon", "mars", "mercury", "jupiter", "venus", "saturn"] as PlanetId[]) {
    it(`${p}: Swiss vs astronomy-engine`, () => {
      expect(angDiff(tropicalLongitude(jd, p), aeTropical(p, jd))).toBeLessThan(ARCMIN);
    });
    it(`${p}: sidereal = tropical − ayanamsa`, () => {
      const row = r.planets.find((x) => x.id === p)!;
      expect(angDiff(row.lon, aeTropical(p, jd) - r.meta.ayanamsa)).toBeLessThan(ARCMIN);
    });
  }
  it("lagna vs independent ascendant", () => {
    const indep = aeAscendant(jd, input.place.lat, input.place.lon) - r.meta.ayanamsa;
    expect(angDiff(siderealAscendant(jd, input.place.lat, input.place.lon), indep)).toBeLessThan(ARCMIN);
    expect(angDiff(r.lagna.lon, indep)).toBeLessThan(ARCMIN);
  });
  it("ketu is exactly opposite rahu", () => {
    const ra = r.planets.find((x) => x.id === "rahu")!;
    const ke = r.planets.find((x) => x.id === "ketu")!;
    expect(angDiff(ke.lon, ra.lon + 180)).toBeLessThan(1e-9);
  });
});

describe("well-known charts", () => {
  it("2 Oct 1869 Porbandar: Libra lagna, Moon in Cancer (Ashlesha)", () => {
    const r = computeKundali(BIRTHS.gandhi);
    expect(r.lagna.rashi).toBe(6);
    expect(r.moon.rashi).toBe(3);
    expect(r.panchang.nakshatra.index).toBe(8);
  });
  it("15 Aug 1947 00:00 Delhi: Taurus lagna, five planets in Cancer, Moon in Pushya", () => {
    const r = computeKundali(BIRTHS.independence);
    expect(r.lagna.rashi).toBe(1);
    const sign = (id: string) => r.planets.find((p) => p.id === id)!.rashi;
    for (const id of ["sun", "moon", "mercury", "venus", "saturn"]) expect(sign(id)).toBe(3);
    expect(sign("mars")).toBe(2);
    expect(sign("jupiter")).toBe(6);
    expect(sign("rahu")).toBe(1);
    expect(sign("ketu")).toBe(7);
    expect(r.panchang.nakshatra.index).toBe(7);
    expect(r.meta.utcOffsetMinutes).toBe(330);
  });
  it("25 Dec 2023 21:35 Satkhira matches the reference patra", () => {
    const r = computeKundali(BIRTHS.sample);
    expect(r.lagna.rashi).toBe(4); // সিংহ লগ্ন
    expect(r.moon.rashi).toBe(1); // বৃষ রাশি
    expect(r.panchang.nakshatra.index).toBe(3); // রোহিণী
    expect(r.panchang.tithi.name).toBe("চতুর্দশী");
    expect(r.panchang.tithi.paksha).toBe("শুক্ল");
    expect(r.panchang.yoga.name).toBe("শুভ");
    expect(r.panchang.karana.name).toBe("বণিজ");
    expect(r.panchang.weekday).toBe(1); // সোমবার
    expect(r.bengaliDate).toMatchObject({ year: 1430, month: 8, day: 9, shaka: 1945 });
    expect(r.moon).toMatchObject({ gana: "মনুষ্য", varna: "বৈশ্য", yoni: "সর্প", nadi: "অন্ত্য" });
    expect(r.vimshottari.birthLord).toBe("moon");
    expect(r.ashtottari.birthLord).toBe("venus");
    expect(toDandaPala(r.panchang.ishtakalDays!)).toEqual({ danda: 37, pala: 15 });
    expect(r.meta.utcOffsetMinutes).toBe(360);
  });
  it("war-time IST (+6:30) is applied in 1943", () => {
    expect(computeKundali(BIRTHS.kolkata1943).meta.utcOffsetMinutes).toBe(390);
  });
});

describe("Bengali new year (পয়লা বৈশাখ, West Bengal)", () => {
  const at = (date: string) =>
    computeKundali({
      name: "x",
      gender: "male",
      date,
      time: "12:00",
      place: { name: "Kolkata", lat: 22.5726, lon: 88.3639, timezone: "Asia/Kolkata" },
    }).bengaliDate;
  it("15 Apr 2023 = ১ বৈশাখ ১৪৩০", () => expect(at("2023-04-15")).toMatchObject({ year: 1430, month: 0, day: 1 }));
  it("14 Apr 2024 = ১ বৈশাখ ১৪৩১", () => expect(at("2024-04-14")).toMatchObject({ year: 1431, month: 0, day: 1 }));
  it("15 Apr 2025 = ১ বৈশাখ ১৪৩২", () => expect(at("2025-04-15")).toMatchObject({ year: 1432, month: 0, day: 1 }));
  it("13 Apr 2024 is the last day of চৈত্র ১৪৩০", () => expect(at("2024-04-13")).toMatchObject({ year: 1430, month: 11 }));
});

describe("before-sunrise births belong to the previous Hindu day", () => {
  it("04:00 on 26 Dec 2023 is still Monday's (সোমবার) panchang day", () => {
    const r = computeKundali({ ...BIRTHS.sample, time: "04:00", date: "2023-12-26" });
    expect(r.panchang.weekday).toBe(1);
    expect(r.panchang.hinduDate).toBe("2023-12-25");
  });
});

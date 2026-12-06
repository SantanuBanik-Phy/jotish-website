// Pure (no ephemeris) unit tests: formatting, panchang elements, dashas.
import { describe, expect, it } from "vitest";
import { DateTime } from "luxon";
import {
  formatDmsBn,
  toBn,
  toDandaPala,
  yearsToYmd,
} from "@/lib/astro/bn";
import {
  karanaOf,
  nakshatraOf,
  navamshaSign,
  rashiOf,
  tithiOf,
  yogaOf,
} from "@/lib/astro/panchang";
import { ashtottari, ashtottariLordOf, vimshottari, vimshottariAntardashas, DASHA_YEAR_DAYS } from "@/lib/astro/dasha";
import { dignityOf, isCombust } from "@/lib/astro/dignity";
import { bengaliDateFromSankranti } from "@/lib/astro/bengaliDate";
import { localToUt } from "@/lib/astro/time";

describe("Bengali formatting", () => {
  it("converts digits", () => {
    expect(toBn(1945)).toBe("১৯৪৫");
    expect(toBn("12:05")).toBe("১২:০৫");
  });
  it("formats অংশ-কলা-বিকলা with rounding carry", () => {
    expect(formatDmsBn(3 + 12 / 60 + 45 / 3600)).toBe("০৩°১২'৪৫\"");
    expect(formatDmsBn(29.99999999)).toBe("৩০°০০'০০\"");
  });
  it("converts days to দণ্ড-পল", () => {
    expect(toDandaPala(0.5)).toEqual({ danda: 30, pala: 0 });
    expect(toDandaPala(1 / 60 + 1 / 3600)).toEqual({ danda: 1, pala: 1 });
  });
  it("splits years into y/m/d", () => {
    expect(yearsToYmd(7.5)).toEqual({ y: 7, m: 6, d: 0 });
    expect(yearsToYmd(0.25)).toEqual({ y: 0, m: 3, d: 0 });
  });
});

describe("Rashi / nakshatra / navamsha", () => {
  it("maps boundaries", () => {
    expect(rashiOf(0).index).toBe(0);
    expect(rashiOf(359.999).index).toBe(11);
    expect(nakshatraOf(0).index).toBe(0);
    expect(nakshatraOf(13.3334).index).toBe(1);
    expect(nakshatraOf(359.99).index).toBe(26);
    expect(nakshatraOf(359.99).pada).toBe(4);
    expect(nakshatraOf(53.296).name).toBe("রোহিণী");
    expect(nakshatraOf(53.296).pada).toBe(4);
  });
  it("navamsha: movable starts from itself, fixed from 9th, dual from 5th", () => {
    expect(navamshaSign(1)).toBe(0); // Aries 1° → Aries
    expect(navamshaSign(31)).toBe(9); // Taurus 1° → Capricorn
    expect(navamshaSign(61)).toBe(6); // Gemini 1° → Libra
    expect(navamshaSign(119)).toBe(11); // Cancer 29° → Pisces
  });
});

describe("Panchang elements", () => {
  it("tithi", () => {
    expect(tithiOf(0, 5).name).toBe("প্রতিপদ");
    expect(tithiOf(0, 5).paksha).toBe("শুক্ল");
    expect(tithiOf(0, 170).name).toBe("পূর্ণিমা");
    expect(tithiOf(0, 181).paksha).toBe("কৃষ্ণ");
    expect(tithiOf(0, 355).name).toBe("অমাবস্যা");
    expect(tithiOf(100, 100 + 13 * 12 + 1).name).toBe("চতুর্দশী");
  });
  it("yoga", () => {
    expect(yogaOf(0, 1).name).toBe("বিষ্কম্ভ");
    expect(yogaOf(200, 159.9).name).toBe("বৈধৃতি");
  });
  it("karana fixed and movable", () => {
    expect(karanaOf(0, 1).name).toBe("কিংস্তুঘ্ন");
    expect(karanaOf(0, 7).name).toBe("বব");
    expect(karanaOf(0, 7 * 6 + 1).name).toBe("বিষ্টি"); // শুক্ল চতুর্থী 2nd half
    expect(karanaOf(0, 14 * 6 + 1).name).toBe("বিষ্টি"); // শুক্ল অষ্টমী 1st half
    expect(karanaOf(0, 342 + 1).name).toBe("শকুনি");
    expect(karanaOf(0, 359).name).toBe("নাগ");
  });
});

describe("Vimshottari", () => {
  it("full balance at start of Ashwini (Ketu 7y)", () => {
    const d = vimshottari(0, 2451545);
    expect(d.birthLord).toBe("ketu");
    expect(d.balanceYears).toBeCloseTo(7, 9);
    expect(d.periods[0].startJd).toBeCloseTo(2451545, 9);
    expect(d.periods.map((p) => p.lord)).toEqual([
      "ketu", "venus", "sun", "moon", "mars", "rahu", "jupiter", "saturn", "mercury",
    ]);
    const total = d.periods.at(-1)!.endJd - d.periods[0].startJd;
    expect(total / DASHA_YEAR_DAYS).toBeCloseTo(120, 9);
  });
  it("half-way through Rohini (Moon) leaves 5 years", () => {
    const lon = 40 + 360 / 27 / 2;
    const d = vimshottari(lon, 2451545);
    expect(d.birthLord).toBe("moon");
    expect(d.balanceYears).toBeCloseTo(5, 9);
  });
  it("antardashas sum to the mahadasha", () => {
    const md = vimshottari(100, 2451545).periods[2];
    const ad = vimshottariAntardashas(md);
    expect(ad[0].lord).toBe(md.lord);
    expect(ad.at(-1)!.endJd).toBeCloseTo(md.endJd, 6);
  });
});

describe("Ashtottari", () => {
  it("group lords", () => {
    expect(ashtottariLordOf(70).lord).toBe("sun"); // Ardra
    expect(ashtottariLordOf(125).lord).toBe("moon"); // Magha
    expect(ashtottariLordOf(270).lord).toBe("saturn"); // U.Ashadha
    expect(ashtottariLordOf(355).lord).toBe("rahu"); // Revati
    expect(ashtottariLordOf(5).lord).toBe("rahu"); // Ashwini
    expect(ashtottariLordOf(30).lord).toBe("venus"); // Krittika
  });
  it("balance across the 0° wrap (Rahu group 333°20'→26°40')", () => {
    const d = ashtottari(0, 0);
    // Rahu group spans 53°20'; at 0° it has 26°40' left → half of 12 years.
    expect(d.birthLord).toBe("rahu");
    expect(d.balanceYears).toBeCloseTo(6, 9);
    const total = d.periods.at(-1)!.endJd - d.periods[0].startJd;
    expect(total / DASHA_YEAR_DAYS).toBeCloseTo(108, 9);
  });
});

describe("Dignity", () => {
  it("exaltation, debilitation, own, moolatrikona", () => {
    expect(dignityOf("sun", 0, 10)).toBe("উচ্চ");
    expect(dignityOf("sun", 6, 10)).toBe("নীচ");
    expect(dignityOf("sun", 4, 10)).toBe("মূলত্রিকোণ");
    expect(dignityOf("sun", 4, 25)).toBe("স্বক্ষেত্র");
    expect(dignityOf("moon", 1, 2)).toBe("উচ্চ");
    expect(dignityOf("moon", 1, 23)).toBe("মূলত্রিকোণ");
    expect(dignityOf("saturn", 4, 1)).toBe("শত্রুক্ষেত্র");
    expect(dignityOf("jupiter", 4, 1)).toBe("মিত্রক্ষেত্র");
    expect(dignityOf("rahu", 4, 1)).toBe("—");
  });
  it("combustion", () => {
    expect(isCombust("mars", 250, 240, false)).toBe(true);
    expect(isCombust("venus", 249, 240, true)).toBe(false);
    expect(isCombust("venus", 249, 240, false)).toBe(true);
    expect(isCombust("mercury", 355, 5, false)).toBe(true); // across 0°
  });
});

describe("Bengali calendar (pure part)", () => {
  const z = { zone: "Asia/Kolkata" };
  it("Poush 9, 1430 for 25 Dec 2023", () => {
    const r = bengaliDateFromSankranti({
      signIndex: 8,
      sankrantiCivil: DateTime.fromISO("2023-12-16T15:58", z),
      hinduDay: DateTime.fromISO("2023-12-25T06:13", z),
    });
    expect(r).toEqual({ year: 1430, month: 8, day: 9, shaka: 1945 });
  });
  it("Magh belongs to the previous Bengali year's Baishakh", () => {
    const r = bengaliDateFromSankranti({
      signIndex: 9,
      sankrantiCivil: DateTime.fromISO("2024-01-15T02:30", z),
      hinduDay: DateTime.fromISO("2024-01-20T06:20", z),
    });
    expect(r.year).toBe(1430);
    expect(r.day).toBe(5);
  });
});

describe("Time zones", () => {
  it("uses historical IST offsets (war time +6:30 in 1943)", () => {
    expect(localToUt({ date: "1943-06-01", time: "12:00", timezone: "Asia/Kolkata" }).offsetMinutes).toBe(390);
    expect(localToUt({ date: "1990-06-01", time: "12:00", timezone: "Asia/Kolkata" }).offsetMinutes).toBe(330);
  });
  it("Bangladesh 2009 DST (+7)", () => {
    expect(localToUt({ date: "2009-07-01", time: "12:00", timezone: "Asia/Dhaka" }).offsetMinutes).toBe(420);
  });
  it("manual offset overrides the zone", () => {
    const r = localToUt({ date: "2000-01-01", time: "12:00", timezone: "Asia/Kolkata", utcOffsetMinutes: 0 });
    expect(r.jdUt).toBeCloseTo(2451545.0, 9);
  });
});

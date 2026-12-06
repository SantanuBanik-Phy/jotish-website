import { describe, expect, it } from "vitest";
import { computeKundali } from "@/lib/astro/kundali";
import { aspectedHouses, currentDasha, doshas, lifeAreas, planetReadings, yogas } from "@/lib/astro/analysis";
import { ashtakoota } from "@/lib/astro/matching";
import type { BirthInput } from "@/lib/astro/types";

const india: BirthInput = {
  name: "India 1947",
  gender: "male",
  date: "1947-08-15",
  time: "00:00",
  place: { name: "New Delhi", lat: 28.6139, lon: 77.209, timezone: "Asia/Kolkata" },
};
const NOW = new Date("2026-12-06T00:00:00Z");

describe("aspects", () => {
  it("special aspects", () => {
    expect(aspectedHouses("sun", 1)).toEqual([7]);
    expect(aspectedHouses("mars", 1)).toEqual([7, 4, 8]);
    expect(aspectedHouses("jupiter", 10)).toEqual([4, 2, 6]);
    expect(aspectedHouses("saturn", 12)).toEqual([6, 2, 9]);
  });
});

describe("doshas and yogas — 15 Aug 1947 chart", () => {
  const r = computeKundali(india, NOW);
  const d = Object.fromEntries(doshas(r).map((x) => [x.key, x]));
  it("Kaal Sarp yoga is present (all planets between Rahu and Ketu)", () => {
    expect(d.kaalsarp.present).toBe(true);
  });
  it("Mars in 2nd from Taurus lagna → manglik from lagna", () => {
    expect(d.manglik.present).toBe(true);
  });
  it("Sun, Moon with no node in same sign → no grahan dosha", () => {
    expect(d.grahan.present).toBe(false);
  });
  it("five planets in Cancer (3rd) give some yoga list without crashing", () => {
    expect(Array.isArray(yogas(r))).toBe(true);
  });
  it("sade sati uses transit Saturn", () => {
    expect(d.sadesati.text).toContain("গোচরে শনি");
  });
});

describe("current dasha", () => {
  it("finds md/ad/pd containing now and antardashas tile the mahadasha", () => {
    const r = computeKundali(india, NOW);
    const cd = currentDasha(r, r.transit.jd)!;
    for (const p of [cd.md, cd.ad, cd.pd]) {
      expect(p.startJd).toBeLessThanOrEqual(r.transit.jd);
      expect(p.endJd).toBeGreaterThan(r.transit.jd);
    }
    expect(cd.antardashas[0].startJd).toBeCloseTo(cd.md.startJd, 6);
    expect(cd.antardashas.at(-1)!.endJd).toBeCloseTo(cd.md.endJd, 6);
  });
});

describe("readings", () => {
  it("has a reading for each graha and nine life areas", () => {
    const r = computeKundali(india, NOW);
    expect(planetReadings(r)).toHaveLength(9);
    const areas = lifeAreas(r);
    expect(areas).toHaveLength(9);
    for (const a of areas) expect(a.text.length).toBeGreaterThan(20);
    expect(areas.find((a) => a.key === "career")!.text).toContain("উপযুক্ত কর্মক্ষেত্র");
  });
});

describe("Ashtakoota", () => {
  it("same nakshatra & pada: 28 with nadi dosha", () => {
    const m = { rashi: 1, degInSign: 15, nakshatra: 3, pada: 2 };
    const res = ashtakoota(m, m);
    expect(res.total).toBe(28);
    expect(res.kootas.find((k) => k.key === "nadi")!.score).toBe(0);
  });
  it("same nakshatra, different pada cancels nadi dosha", () => {
    const res = ashtakoota(
      { rashi: 1, degInSign: 12, nakshatra: 3, pada: 1 },
      { rashi: 1, degInSign: 18, nakshatra: 3, pada: 3 },
    );
    expect(res.kootas.find((k) => k.key === "nadi")!.score).toBe(8);
  });
  it("6/8 bhakoot gives 0 unless lords are the same", () => {
    // Aries (Mars) & Virgo (Mercury): 6/8
    const a = ashtakoota({ rashi: 0, degInSign: 5, nakshatra: 0, pada: 2 }, { rashi: 5, degInSign: 5, nakshatra: 11, pada: 3 });
    expect(a.kootas.find((k) => k.key === "bhakoot")!.score).toBe(0);
    // Aries & Scorpio share Mars: 8/6 but cancelled
    const b = ashtakoota({ rashi: 0, degInSign: 5, nakshatra: 0, pada: 2 }, { rashi: 7, degInSign: 5, nakshatra: 16, pada: 1 });
    expect(b.kootas.find((k) => k.key === "bhakoot")!.score).toBe(7);
  });
  it("total never exceeds 36 and each koota stays within its max", () => {
    for (let b = 0; b < 27; b += 4)
      for (let g = 0; g < 27; g += 5) {
        const res = ashtakoota(
          { rashi: Math.floor((b * 40) / 3 / 30), degInSign: 5, nakshatra: b, pada: 1 },
          { rashi: Math.floor((g * 40) / 3 / 30), degInSign: 5, nakshatra: g, pada: 2 },
        );
        expect(res.total).toBeLessThanOrEqual(36);
        for (const k of res.kootas) expect(k.score).toBeLessThanOrEqual(k.max);
      }
  });
});

import { extraChecks, rajjuOf, kootaExplanation } from "@/lib/astro/matching";
import { bhavaTable, gochar, luckyInfo, upcomingPeriods, NAKSHATRA_INFO, NAME_SYLLABLES } from "@/lib/astro/details";

describe("extra matching checks", () => {
  it("rajju pattern repeats every 9 nakshatras (পাদ কটি নাভি কণ্ঠ শির কণ্ঠ নাভি কটি পাদ)", () => {
    expect([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(rajjuOf)).toEqual([0, 1, 2, 3, 4, 3, 2, 1, 0, 0]);
  });
  it("Ashwini–Jyeshtha is a vedha pair", () => {
    const x = extraChecks({ rashi: 0, degInSign: 1, nakshatra: 0, pada: 1 }, { rashi: 7, degInSign: 20, nakshatra: 17, pada: 2 });
    expect(x.find((c) => c.key === "vedha")!.ok).toBe(false);
  });
  it("every koota has an explanation", () => {
    const m = ashtakoota({ rashi: 1, degInSign: 15, nakshatra: 3, pada: 2 }, { rashi: 6, degInSign: 10, nakshatra: 14, pada: 1 });
    for (const k of m.kootas) expect(kootaExplanation(k).length).toBeGreaterThan(5);
  });
});

describe("details", () => {
  const r = computeKundali(india, NOW);
  it("tables are complete", () => {
    expect(NAKSHATRA_INFO).toHaveLength(27);
    expect(NAME_SYLLABLES).toHaveLength(27);
    expect(bhavaTable(r)).toHaveLength(12);
    expect(gochar(r)).toHaveLength(3);
  });
  it("lucky gems start with the lagna lord (Taurus → Venus → diamond)", () => {
    const l = luckyInfo(r);
    expect(l.lagnaLord).toBe("venus");
    expect(l.gems[0].gem).toContain("হীরা");
  });
  it("upcoming periods start with the running antardasha", () => {
    const u = upcomingPeriods(r, r.transit.jd, 5);
    expect(u).toHaveLength(5);
    expect(u[0].current).toBe(true);
    for (let i = 1; i < u.length; i++) expect(u[i].startJd).toBeCloseTo(u[i - 1].endJd, 6);
  });
});

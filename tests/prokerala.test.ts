// Reference: Prokerala Guna Milan (Ashtakoot) for two births in Ujjain.
// Girl 2 Nov 1997 8:15 PM, Boy 10 May 1995 6:30 AM → 20.5 / 36 with
// Varna 0, Vasya 0, Tara 1.5, Yoni 2, Maitri 5, Gana 5, Bhakoot 7, Nadi 0.
import { describe, expect, it } from "vitest";
import { computeKundali } from "@/lib/astro/kundali";
import { ashtakoota } from "@/lib/astro/matching";
import { doshas } from "@/lib/astro/analysis";
import type { BirthInput } from "@/lib/astro/types";

const ujjain = { name: "Ujjain", lat: 23.1765, lon: 75.7885, timezone: "Asia/Kolkata" };
const boy: BirthInput = { name: "Boy", gender: "male", date: "1995-05-10", time: "06:30", place: ujjain };
const girl: BirthInput = { name: "Girl", gender: "female", date: "1997-11-02", time: "20:15", place: ujjain };

const moonOf = (i: BirthInput) => {
  const k = computeKundali(i);
  const m = k.planets.find((p) => p.id === "moon")!;
  return { k, m: { rashi: m.rashi, degInSign: m.degInSign, nakshatra: m.nakshatra, pada: m.pada } };
};

describe("Prokerala guna milan reference", () => {
  const b = moonOf(boy);
  const g = moonOf(girl);
  const res = ashtakoota(b.m, g.m);
  it("moon signs and nakshatras", () => {
    expect(b.m.rashi).toBe(4); // Simha
    expect(b.m.nakshatra).toBe(10); // Purva Phalguni
    expect(g.m.rashi).toBe(7); // Vrischika
    expect(g.m.nakshatra).toBe(16); // Anuradha
  });
  it("each koota and the total match", () => {
    const sc = Object.fromEntries(res.kootas.map((k) => [k.key, k.score]));
    expect(sc).toEqual({ varna: 0, vashya: 0, tara: 1.5, yoni: 2, maitri: 5, gana: 5, bhakoot: 7, nadi: 0 });
    expect(res.total).toBe(20.5);
  });
  it("manglik: girl has Mars in 8th from lagna (cancelled), boy not manglik from lagna", () => {
    const gm = doshas(g.k).find((d) => d.key === "manglik")!;
    const bm = doshas(b.k).find((d) => d.key === "manglik")!;
    expect(g.k.planets.find((p) => p.id === "mars")!.house).toBe(8);
    expect(gm.strength).toBe("cancelled");
    expect(b.k.planets.find((p) => p.id === "mars")!.house).toBe(3);
    expect(bm.strength).not.toBe("strong");
  });
});

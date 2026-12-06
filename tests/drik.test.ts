// Reference values read from Drik Panchang (Kolkata, 25 Dec 2023).
// Each element must change within ±2 minutes of the time Drik publishes.
import { describe, expect, it } from "vitest";
import { computeKundali } from "@/lib/astro/kundali";
import type { BirthInput } from "@/lib/astro/types";

const at = (date: string, time: string) =>
  computeKundali({
    name: "ref",
    gender: "male",
    date,
    time,
    place: { name: "Kolkata", lat: 22.5726, lon: 88.3639, timezone: "Asia/Kolkata" },
  } as BirthInput);

describe("Drik Panchang, Kolkata 25 Dec 2023", () => {
  it("sunrise 06:14, sunset 04:59 PM, dinamana 10h45m20s", () => {
    const r = at("2023-12-25", "12:00");
    expect(r.panchang.sunrise!.slice(11, 16)).toMatch(/06:1[34]/);
    expect(r.panchang.sunset!.slice(11, 16)).toMatch(/16:5[89]/);
    const dinSec = r.panchang.dinmanDays! * 86400;
    expect(Math.abs(dinSec - (10 * 3600 + 45 * 60 + 20))).toBeLessThan(30);
  });
  it("Rohini ends 09:39 PM", () => {
    expect(at("2023-12-25", "21:37").panchang.nakshatra.index).toBe(3);
    expect(at("2023-12-25", "21:41").panchang.nakshatra.index).toBe(4);
  });
  it("Garaja karana ends 05:48 PM, then Vanija", () => {
    expect(at("2023-12-25", "17:46").panchang.karana.name).toBe("গর");
    expect(at("2023-12-25", "17:50").panchang.karana.name).toBe("বণিজ");
  });
  it("Chaturdashi ends 05:46 AM 26 Dec, then Purnima", () => {
    expect(at("2023-12-26", "05:44").panchang.tithi.name).toBe("চতুর্দশী");
    expect(at("2023-12-26", "05:48").panchang.tithi.name).toBe("পূর্ণিমা");
  });
  it("Shubha yoga ends 04:23 AM 26 Dec, then Shukla", () => {
    expect(at("2023-12-26", "04:21").panchang.yoga.name).toBe("শুভ");
    expect(at("2023-12-26", "04:25").panchang.yoga.name).toBe("শুক্ল");
  });
  it("Moon in Vrishabha, Sun in Dhanu (Mula)", () => {
    const r = at("2023-12-25", "12:00");
    expect(r.moon.rashi).toBe(1);
    const sun = r.planets.find((p) => p.id === "sun")!;
    expect(sun.rashi).toBe(8);
    expect(sun.nakshatra).toBe(18);
  });
});

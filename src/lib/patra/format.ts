// Turns a computed KundaliResult into the Bengali text shown on the patra.
import {
  NAKSHATRA_BN,
  PLANET_BN,
  PLANET_POSSESSIVE_BN,
  RASHI_BN,
  VAAR_BN,
  BENGALI_MONTH_BN,
} from "../astro/constants";
import {
  formatClockBn,
  formatDandaPalaBn,
  formatDateBn,
  formatDateShortBn,
  formatDmsBn,
  formatTimeBn,
  formatYmdBn,
  toBn,
  pad2,
} from "../astro/bn";
import type { KundaliResult, PlanetRow } from "../astro/types";

export interface Segment {
  t: string;
  b?: boolean; // emphasised (computed value)
}

function parseIsoLocal(iso: string | null): { h: number; m: number } | null {
  if (!iso) return null;
  const m = /T(\d{2}):(\d{2})/.exec(iso);
  return m ? { h: Number(m[1]), m: Number(m[2]) } : null;
}

export function birthDateParts(r: KundaliResult) {
  const [y, mo, d] = r.input.date.split("-").map(Number);
  const [h, mi] = r.input.time.split(":").map(Number);
  return { y, mo, d, h, mi };
}

export const genderWord = (r: KundaliResult) =>
  r.input.gender === "female" ? "জাতিকা" : "জাতক";

export function bengaliDateText(r: KundaliResult): string {
  const b = r.bengaliDate;
  return `${toBn(b.day)} ${BENGALI_MONTH_BN[b.month]} ${toBn(b.year)} বঙ্গাব্দ`;
}

export function clockText(iso: string | null): string {
  const t = parseIsoLocal(iso);
  return t ? formatClockBn(t.h, t.m) : "—";
}

export function offsetText(min: number): string {
  const sign = min < 0 ? "-" : "+";
  const a = Math.abs(min);
  return `UTC ${sign}${pad2(Math.floor(a / 60))}:${pad2(a % 60)}`;
}

export function latLonText(lat: number, lon: number): string {
  const f = (v: number, p: string, n: string) => {
    const a = Math.abs(v);
    const d = Math.floor(a);
    const m = Math.round((a - d) * 60);
    return `${toBn(d)}°${toBn(pad2(m === 60 ? 0 : m))}' ${v >= 0 ? p : n}`;
  };
  return `${f(lat, "উ", "দ")}, ${f(lon, "পূ", "প")}`;
}

export function planetStatus(p: PlanetRow): string {
  const parts: string[] = [];
  if (p.dignity !== "—") parts.push(p.dignity);
  if (p.retrograde && p.id !== "rahu" && p.id !== "ketu") parts.push("বক্রী");
  if (p.combust) parts.push("অস্ত");
  return parts.join(", ") || "—";
}

export function planetName(p: PlanetRow): string {
  return p.id === "lagna" ? "লগ্ন" : PLANET_BN[p.id];
}

export function dmsInSign(p: PlanetRow): string {
  return formatDmsBn(p.degInSign);
}

export function nakshatraPadaText(p: PlanetRow): string {
  return `${NAKSHATRA_BN[p.nakshatra]} (${toBn(p.pada)})`;
}

/** The traditional jataka paragraph, with computed values marked bold. */
export function jatakaParagraph(r: KundaliResult): Segment[] {
  const { y, mo, d, h, mi } = birthDateParts(r);
  const p = r.panchang;
  const bd = r.bengaliDate;
  const i = r.input;
  const female = i.gender === "female";
  const S: Segment[] = [];
  const t = (s: string) => S.push({ t: s });
  const b = (s: string) => S.push({ t: s, b: true });

  t("ওঁ শুভমস্তু। শ্রীশ্রী শকাব্দাঃ ");
  b(toBn(bd.shaka));
  t(", বঙ্গাব্দ ");
  b(`${toBn(bd.year)} সন`);
  t(", ");
  b(BENGALI_MONTH_BN[bd.month]);
  t(" মাসস্য ");
  b(toBn(bd.day));
  t(" দিবসে, ");
  b(VAAR_BN[p.weekday].replace("বার", ""));
  t(" বাসরে, ইংরেজি ");
  b(formatDateBn({ year: y, month: mo, day: d }));
  t(" খ্রিস্টাব্দে, ");
  b(`${p.tithi.paksha}পক্ষীয় ${p.tithi.name}`);
  t(" তিথৌ, ");
  b(NAKSHATRA_BN[p.nakshatra.index]);
  t(" নক্ষত্রে, ");
  b(p.yoga.name);
  t(" যোগে, ");
  b(p.karana.name);
  t(" করণে, ");
  b(RASHI_BN[r.lagna.rashi]);
  t(" লগ্নে, ");
  b(formatTimeBn(h, mi));
  t(" সময়ে");
  if (p.ishtakalDays !== null) {
    t(" (সূর্যোদয়াদিষ্ট ");
    b(formatDandaPalaBn(p.ishtakalDays));
    t(")");
  }
  t(", ");
  b(i.place.name);
  t(" নামক স্থানে ");
  if (i.fatherName?.trim()) {
    t("সদাচারী শ্রীযুক্ত ");
    b(i.fatherName.trim());
    t(" মহাশয়ের ঔরসে ");
  }
  if (i.motherName?.trim()) {
    t("এবং শ্রীমতী ");
    b(i.motherName.trim());
    t(" দেবীর গর্ভে ");
  }
  t(female ? "পরম কল্যাণীয়া কন্যা " : "পরম কল্যাণীয় পুত্র ");
  b(`${female ? "শ্রীমতী" : "শ্রীমান"} ${i.name.trim()}`);
  t(" শুভ জন্মগ্রহণ করেন। ");
  t(female ? "জাতিকার রাশি " : "জাতকের রাশি ");
  b(RASHI_BN[r.moon.rashi]);
  t(", রাশ্যধিপতি ");
  b(PLANET_BN[r.moon.rashiLord]);
  t(", ");
  b(r.moon.gana);
  t(" গণ, ");
  b(r.moon.varna);
  t(" বর্ণ, ");
  b(r.moon.yoni);
  t(" যোনি, ");
  b(r.moon.nadi);
  t(" নাড়ী, ");
  b(r.moon.vashya);
  t(" বশ্য। পরাশর মতে বিংশোত্তরী দশায় ");
  b(PLANET_POSSESSIVE_BN[r.vimshottari.birthLord]);
  t(" দশায় জন্ম, ভোগ্য ");
  b(formatYmdBn(r.vimshottari.balanceYears));
  t("। অষ্টোত্তরী মতে ");
  b(PLANET_POSSESSIVE_BN[r.ashtottari.birthLord]);
  t(" দশায় জন্ম, ভোগ্য ");
  b(formatYmdBn(r.ashtottari.balanceYears));
  t("।");
  if (p.dinmanDays !== null && p.ratrimanDays !== null) {
    t(" দিনমান ");
    b(formatDandaPalaBn(p.dinmanDays));
    t(", রাত্রিমান ");
    b(formatDandaPalaBn(p.ratrimanDays));
    t("।");
  }
  return S;
}

export function dashaDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return formatDateShortBn({ year: y, month: m, day: d });
}

export function isCurrentPeriod(start: string, end: string, today = new Date()) {
  const t = today.toISOString().slice(0, 10);
  return start <= t && t < end;
}

export { formatYmdBn, formatDandaPalaBn, toBn, formatDateBn };

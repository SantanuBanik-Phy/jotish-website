// Bengali numerals and angle / duration formatting helpers.
import { GREGORIAN_MONTH_BN } from "./constants";

const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

export function toBn(input: number | string): string {
  return String(input).replace(/[0-9]/g, (d) => BN_DIGITS[Number(d)]);
}

export function pad2(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

/** Normalise any angle to [0, 360). */
export function norm360(x: number): number {
  const r = x % 360;
  return r < 0 ? r + 360 : r;
}

/** Split degrees into whole degrees, minutes, seconds (rounded to the second). */
export function toDms(deg: number): { d: number; m: number; s: number } {
  let total = Math.round(deg * 3600);
  const d = Math.floor(total / 3600);
  total -= d * 3600;
  const m = Math.floor(total / 60);
  const s = total - m * 60;
  return { d, m, s };
}

/** অংশ-কলা-বিকলা, e.g. ০৩°১২'৪৫" */
export function formatDmsBn(deg: number): string {
  const { d, m, s } = toDms(deg);
  return toBn(`${pad2(d)}°${pad2(m)}'${pad2(s)}"`);
}

/** Duration in days → দণ্ড / পল (1 day = 60 দণ্ড, 1 দণ্ড = 60 পল). */
export function toDandaPala(days: number): { danda: number; pala: number } {
  let pala = Math.round(days * 3600);
  const danda = Math.floor(pala / 60);
  pala -= danda * 60;
  return { danda, pala };
}

export function formatDandaPalaBn(days: number): string {
  const { danda, pala } = toDandaPala(days);
  return `${toBn(danda)} দণ্ড ${toBn(pala)} পল`;
}

/** Year/month/day breakdown of a span given in years (30-day months). */
export function yearsToYmd(years: number): { y: number; m: number; d: number } {
  const y = Math.floor(years + 1e-9);
  const remMonths = (years - y) * 12;
  const m = Math.floor(remMonths + 1e-9);
  const d = Math.floor((remMonths - m) * 30 + 1e-6);
  return { y, m, d };
}

export function formatYmdBn(years: number): string {
  const { y, m, d } = yearsToYmd(years);
  return `${toBn(y)} বছর ${toBn(m)} মাস ${toBn(d)} দিন`;
}

/** Plain civil date parts. */
export interface CivilDate {
  year: number;
  month: number; // 1-12
  day: number;
}

export function formatDateBn(d: CivilDate): string {
  return `${toBn(d.day)} ${GREGORIAN_MONTH_BN[d.month - 1]} ${toBn(d.year)}`;
}

/** dd-mm-yyyy with Bengali digits. */
export function formatDateShortBn(d: CivilDate): string {
  return toBn(`${pad2(d.day)}-${pad2(d.month)}-${d.year}`);
}

/** 24h hour+minute → Bengali clock text with part of day, e.g. "রাত ৯টা ৩৫ মিনিট". */
export function formatTimeBn(hour: number, minute: number): string {
  let part: string;
  if (hour >= 4 && hour < 6) part = "ভোর";
  else if (hour >= 6 && hour < 12) part = "সকাল";
  else if (hour >= 12 && hour < 16) part = "দুপুর";
  else if (hour >= 16 && hour < 18) part = "বিকেল";
  else if (hour >= 18 && hour < 20) part = "সন্ধ্যা";
  else part = "রাত";
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${part} ${toBn(h12)}টা ${toBn(pad2(minute))} মিনিট`;
}

/** hh:mm (12h) + AM/PM in Bengali. */
export function formatClockBn(hour: number, minute: number): string {
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  const ampm = hour < 12 ? "পূর্বাহ্ণ" : "অপরাহ্ণ";
  return `${toBn(pad2(h12))}:${toBn(pad2(minute))} ${ampm}`;
}

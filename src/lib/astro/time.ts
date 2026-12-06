// Local civil time ↔ UT conversion with historical time zones (IANA tz db).
import { DateTime, FixedOffsetZone } from "luxon";

export const JD_UNIX_EPOCH = 2440587.5;

export interface LocalBirthTime {
  date: string; // YYYY-MM-DD
  time: string; // HH:mm (24h)
  timezone: string; // IANA zone, e.g. Asia/Kolkata
  /** Optional manual UTC offset in minutes; overrides the zone database. */
  utcOffsetMinutes?: number | null;
}

export interface UtResult {
  jdUt: number;
  utcIso: string;
  offsetMinutes: number;
}

export function localToUt(input: LocalBirthTime): UtResult {
  const [y, mo, d] = input.date.split("-").map(Number);
  const [h, mi] = input.time.split(":").map(Number);
  if ([y, mo, d, h, mi].some((n) => !Number.isFinite(n)))
    throw new Error("অবৈধ তারিখ বা সময়");
  let dt: DateTime;
  if (input.utcOffsetMinutes !== undefined && input.utcOffsetMinutes !== null) {
    dt = DateTime.fromObject(
      { year: y, month: mo, day: d, hour: h, minute: mi },
      { zone: "UTC" },
    ).minus({ minutes: input.utcOffsetMinutes });
    const ms = dt.toMillis();
    return {
      jdUt: ms / 86400000 + JD_UNIX_EPOCH,
      utcIso: dt.toISO()!,
      offsetMinutes: input.utcOffsetMinutes,
    };
  }
  dt = DateTime.fromObject(
    { year: y, month: mo, day: d, hour: h, minute: mi },
    { zone: input.timezone },
  );
  if (!dt.isValid) throw new Error(`অবৈধ টাইমজোন: ${input.timezone}`);
  const ms = dt.toMillis();
  return {
    jdUt: ms / 86400000 + JD_UNIX_EPOCH,
    utcIso: dt.toUTC().toISO()!,
    offsetMinutes: dt.offset,
  };
}

/** Julian day (UT) → local civil date-time in a zone or at a fixed offset. */
export function jdToLocal(
  jdUt: number,
  timezone: string,
  offsetMinutes?: number | null,
): DateTime {
  const ms = Math.round((jdUt - JD_UNIX_EPOCH) * 86400000);
  if (offsetMinutes !== undefined && offsetMinutes !== null) {
    return DateTime.fromMillis(ms, {
      zone: FixedOffsetZone.instance(offsetMinutes),
    });
  }
  return DateTime.fromMillis(ms, { zone: timezone });
}

export function jdFromMillis(ms: number): number {
  return ms / 86400000 + JD_UNIX_EPOCH;
}

// Bengali (West Bengal, solar) calendar date.
// A month starts when the Sun enters a sidereal sign (sankranti). By the
// traditional rule, if the sankranti falls between sunrise and midnight the
// month begins the next day; if after midnight, the day after that. Both
// cases reduce to: month day 1 = civil date of the sankranti + 1.
import type { DateTime } from "luxon";

/** Pure part: given the civil dates, return the Bengali year/month/day. */
export function bengaliDateFromSankranti(params: {
  signIndex: number; // sidereal sun sign at the month start (0 = Mesha → বৈশাখ)
  sankrantiCivil: DateTime; // local date-time of the sankranti
  hinduDay: DateTime; // local civil date of the sunrise that starts the day
}): { year: number; month: number; day: number; shaka: number } {
  const s = params.sankrantiCivil.startOf("day");
  const h = params.hinduDay.startOf("day");
  // Calendar-day difference, safe across DST transitions.
  const day = Math.round(h.diff(s, "days").days);
  const monthStart = s.plus({ days: 1 });
  const month = params.signIndex;
  // বৈশাখ..পৌষ start in Apr..Dec of the same Gregorian year as Baishakh 1;
  // মাঘ, ফাল্গুন, চৈত্র start in Jan..Mar of the following year.
  const baishakhYear = month <= 8 ? monthStart.year : monthStart.year - 1;
  // Poush can start in mid-December; handled by month <= 8 above.
  const year = baishakhYear - 593;
  return { year, month, day, shaka: year + 515 };
}

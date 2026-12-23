import { addDaysToDateString, addMonthsToDateString, diffInDays, toKSTDateString } from "./time";
import type { RecurrenceRule } from "./types";

/** Hard cap on generated occurrences, regardless of `rule.until` — a safety net against an absurdly long rule (also keeps a single write batch well under Firestore's 500-op limit). */
export const MAX_RECURRENCE_OCCURRENCES = 366;

/**
 * CAL-09: every KST occurrence date from `startDateStr` through `rule.until`
 * (inclusive), stepped by `rule.freq`. Always includes `startDateStr` itself
 * as the first occurrence.
 */
export function generateRecurrenceDates(startDateStr: string, rule: RecurrenceRule): string[] {
  const dates: string[] = [];
  let current = startDateStr;
  while (current <= rule.until && dates.length < MAX_RECURRENCE_OCCURRENCES) {
    dates.push(current);
    current =
      rule.freq === "daily"
        ? addDaysToDateString(current, 1)
        : rule.freq === "weekly"
          ? addDaysToDateString(current, 7)
          : addMonthsToDateString(current, 1);
  }
  return dates;
}

/**
 * Moves an event's start/end instants onto a new KST start date, preserving
 * its original wall-clock time(s) and duration (including a multi-day
 * span). Safe as plain millisecond day-shifting because KST has a fixed
 * UTC+9 offset year-round (no DST) — see `kstWallTimeToInstant`.
 */
export function shiftEventToDate(start: Date, end: Date, newStartDateStr: string): { start: Date; end: Date } {
  const deltaDays = diffInDays(toKSTDateString(start), newStartDateStr);
  const deltaMs = deltaDays * 24 * 60 * 60 * 1000;
  return { start: new Date(start.getTime() + deltaMs), end: new Date(end.getTime() + deltaMs) };
}

/**
 * Expands one event into its full set of recurring occurrences (per
 * `rule`), each with `start`/`end` shifted onto its own date and everything
 * else carried over unchanged from `base`.
 */
export function generateRecurringEventInputs<T extends { start: Date; end: Date }>(base: T, rule: RecurrenceRule): T[] {
  const dates = generateRecurrenceDates(toKSTDateString(base.start), rule);
  return dates.map((dateStr) => ({ ...base, ...shiftEventToDate(base.start, base.end, dateStr) }));
}

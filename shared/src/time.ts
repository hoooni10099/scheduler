import { formatInTimeZone } from "date-fns-tz";

export const TIME_ZONE = "Asia/Seoul";

/** Instant -> "YYYY-MM-DD" in KST, independent of the host's local timezone. */
export function toKSTDateString(instant: Date): string {
  return formatInTimeZone(instant, TIME_ZONE, "yyyy-MM-dd");
}

/** Today's calendar date in KST, as "YYYY-MM-DD". */
export function todayKST(now: Date = new Date()): string {
  return toKSTDateString(now);
}

function parseDateString(dateStr: string): { y: number; m: number; d: number } {
  const parts = dateStr.split("-");
  return { y: Number(parts[0]), m: Number(parts[1]), d: Number(parts[2]) };
}

/**
 * Pure calendar-date arithmetic (no timezone involved): both inputs are
 * already KST calendar dates, so we only need UTC epoch-day math to avoid
 * any dependency on the host process's local timezone.
 */
function toEpochDay(dateStr: string): number {
  const { y, m, d } = parseDateString(dateStr);
  return Math.floor(Date.UTC(y, m - 1, d) / 86_400_000);
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function epochDayToDateString(epochDay: number): string {
  const date = new Date(epochDay * 86_400_000);
  return `${date.getUTCFullYear()}-${pad2(date.getUTCMonth() + 1)}-${pad2(date.getUTCDate())}`;
}

/** Number of days from `fromDateStr` to `toDateStr` (positive if `to` is later). */
export function diffInDays(fromDateStr: string, toDateStr: string): number {
  return toEpochDay(toDateStr) - toEpochDay(fromDateStr);
}

/** Adds (or subtracts, for negative `days`) whole days to a "YYYY-MM-DD" string. */
export function addDaysToDateString(dateStr: string, days: number): string {
  return epochDayToDateString(toEpochDay(dateStr) + days);
}

/**
 * Adds (or subtracts, for negative `months`) whole calendar months to a
 * "YYYY-MM-DD" string. Clamps to the target month's last day instead of
 * overflowing into the next one (e.g. Jan 31 + 1 month -> Feb 28, not Mar 3).
 */
export function addMonthsToDateString(dateStr: string, months: number): string {
  const { y, m, d } = parseDateString(dateStr);
  const targetMonthIndex = m - 1 + months; // 0-based; Date.UTC normalizes <0 or >11
  const lastDayOfTargetMonth = new Date(Date.UTC(y, targetMonthIndex + 1, 0)).getUTCDate();
  const clampedDay = Math.min(d, lastDayOfTargetMonth);
  const result = new Date(Date.UTC(y, targetMonthIndex, clampedDay));
  return `${result.getUTCFullYear()}-${pad2(result.getUTCMonth() + 1)}-${pad2(result.getUTCDate())}`;
}

/** 0 = Sunday ... 6 = Saturday, for a "YYYY-MM-DD" calendar date. */
export function weekdayOf(dateStr: string): number {
  const { y, m, d } = parseDateString(dateStr);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

/** Monday of the week containing `dateStr` (ISO week start). */
export function startOfWeekMonday(dateStr: string): string {
  const dow = weekdayOf(dateStr);
  const offsetFromMonday = (dow + 6) % 7;
  return addDaysToDateString(dateStr, -offsetFromMonday);
}

/** The KST calendar date an event falls on: start date for both all-day and timed events. */
export function eventDateKST(event: { start: Date }): string {
  return toKSTDateString(event.start);
}

/**
 * Converts a KST wall-clock date + "HH:mm" time (as typed into a form,
 * meant literally as Asia/Seoul time) into the instant it represents, with
 * no dependency on the host browser's local timezone. KST has a fixed
 * UTC+9 offset year-round (no DST), so this is just a 9-hour shift.
 */
export function kstWallTimeToInstant(dateStr: string, timeStr: string): Date {
  const { y, m, d } = parseDateString(dateStr);
  const timeParts = timeStr.split(":");
  const hh = Number(timeParts[0]);
  const mm = Number(timeParts[1]);
  return new Date(Date.UTC(y, m - 1, d, hh - 9, mm));
}

/**
 * Milliseconds from `nowInstant` until the next KST midnight (00:00 KST of
 * the following calendar day). Used to schedule a "today" refresh so a long
 * -lived tab picks up the new KST date without a reload.
 */
export function msUntilNextKSTMidnight(nowInstant: Date = new Date()): number {
  const tomorrow = addDaysToDateString(todayKST(nowInstant), 1);
  return kstWallTimeToInstant(tomorrow, "00:00").getTime() - nowInstant.getTime();
}

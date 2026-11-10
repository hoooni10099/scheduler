import { addDaysToDateString, startOfWeekMonday, weekdayOf } from "./time";
import type { RepeatRule } from "./types";

const MAX_LOOKBACK_DAYS = 365 * 5;
const MAX_LOOKBACK_WEEKS = 52 * 5;

/**
 * ROUT-03/04: current streak for a "specific weekdays" routine.
 * - Days that aren't in `repeat.days` are skipped, not broken.
 * - Today not done yet doesn't break the streak (it's simply not counted).
 * - The first miss on a required day in the past ends the streak.
 */
function currentStreakForWeekdays(days: number[], doneDates: ReadonlySet<string>, todayStr: string): number {
  if (days.length === 0) return 0;

  let streak = 0;
  let cursor = todayStr;

  for (let i = 0; i < MAX_LOOKBACK_DAYS; i++) {
    const isActiveDay = days.includes(weekdayOf(cursor));
    if (isActiveDay) {
      if (doneDates.has(cursor)) {
        streak++;
      } else if (i !== 0) {
        break; // missed a required day in the past: streak ends here
      } // else: today, not done yet -> no penalty, no count
    }
    cursor = addDaysToDateString(cursor, -1);
  }

  return streak;
}

function countDoneInWeek(doneDates: ReadonlySet<string>, weekStart: string): number {
  let count = 0;
  for (let i = 0; i < 7; i++) {
    if (doneDates.has(addDaysToDateString(weekStart, i))) count++;
  }
  return count;
}

/**
 * ROUT-03/04: current streak (in weeks) for a "N times per week" routine.
 * Weeks start on Monday. The current, still-in-progress week doesn't break
 * the streak even if it hasn't reached `times` yet.
 */
function currentStreakForTimesPerWeek(times: number, doneDates: ReadonlySet<string>, todayStr: string): number {
  let streak = 0;
  let weekStart = startOfWeekMonday(todayStr);

  for (let i = 0; i < MAX_LOOKBACK_WEEKS; i++) {
    const count = countDoneInWeek(doneDates, weekStart);
    if (count >= times) {
      streak++;
    } else if (i !== 0) {
      break; // a fully-elapsed week missed the target: streak ends here
    } // else: current week still in progress -> no penalty, no count
    weekStart = addDaysToDateString(weekStart, -7);
  }

  return streak;
}

export function currentStreak(repeat: RepeatRule, doneDates: ReadonlySet<string>, todayStr: string): number {
  return repeat.type === "weekdays"
    ? currentStreakForWeekdays(repeat.days, doneDates, todayStr)
    : currentStreakForTimesPerWeek(repeat.times, doneDates, todayStr);
}

/** Best streak only ever grows, and is updated whenever a log is toggled on. */
export function nextBestStreak(current: number, previousBest: number): number {
  return Math.max(current, previousBest);
}

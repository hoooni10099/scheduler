import { addDaysToDateString, diffInDays, startOfWeekMonday, weekdayOf } from "./time";
import type { GoalDoc, GoalPeriod, RepeatRule } from "./types";

/** GOAL-01: the periodKey a goal of `period` anchored at `dateStr` belongs to. */
export function periodKeyOf(period: GoalPeriod, dateStr: string): string {
  switch (period) {
    case "day":
      return dateStr;
    case "week":
      return startOfWeekMonday(dateStr);
    case "month":
      return dateStr.slice(0, 7);
    case "year":
      return dateStr.slice(0, 4);
  }
}

function lastDayOfMonthString(yearMonth: string): string {
  const parts = yearMonth.split("-");
  const y = Number(parts[0]);
  const m = Number(parts[1]);
  const lastDay = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return `${yearMonth}-${String(lastDay).padStart(2, "0")}`;
}

/** GOAL-01: the inclusive KST date range (start, end) a periodKey covers. */
export function periodRange(period: GoalPeriod, periodKey: string): { start: string; end: string } {
  switch (period) {
    case "day":
      return { start: periodKey, end: periodKey };
    case "week":
      return { start: periodKey, end: addDaysToDateString(periodKey, 6) };
    case "month":
      return { start: `${periodKey}-01`, end: lastDayOfMonthString(periodKey) };
    case "year":
      return { start: `${periodKey}-01-01`, end: `${periodKey}-12-31` };
  }
}

function daysBetweenInclusive(start: string, end: string): string[] {
  const days: string[] = [];
  let cursor = start;
  while (diffInDays(cursor, end) >= 0) {
    days.push(cursor);
    cursor = addDaysToDateString(cursor, 1);
  }
  return days;
}

/**
 * GOAL-01: how much of a routine's schedule was completed within a period
 * (0-1). "weekdays" routines count applicable days directly; "timesPerWeek"
 * routines count whole weeks (Mon-Sun) that hit the target, considering
 * every week any part of which falls inside the period. A routine with no
 * applicable days/weeks in the period (e.g. a Sunday-only routine checked
 * against a Mon-Fri work week) is trivially satisfied (1), since it isn't
 * meaningful to call it "incomplete" for a period it never applies to.
 */
export function routineCompletionRatio(
  repeat: RepeatRule,
  doneDates: ReadonlySet<string>,
  periodStart: string,
  periodEnd: string,
): number {
  if (repeat.type === "weekdays") {
    const applicableDays = daysBetweenInclusive(periodStart, periodEnd).filter((d) => repeat.days.includes(weekdayOf(d)));
    if (applicableDays.length === 0) return 1;
    const doneCount = applicableDays.filter((d) => doneDates.has(d)).length;
    return doneCount / applicableDays.length;
  }

  const weekStarts = new Set<string>();
  for (const d of daysBetweenInclusive(periodStart, periodEnd)) {
    weekStarts.add(startOfWeekMonday(d));
  }
  const sortedWeekStarts = Array.from(weekStarts).sort();
  if (sortedWeekStarts.length === 0) return 1;

  const satisfiedWeeks = sortedWeekStarts.filter((weekStart) => {
    let count = 0;
    for (let i = 0; i < 7; i++) {
      if (doneDates.has(addDaysToDateString(weekStart, i))) count++;
    }
    return count >= repeat.times;
  });
  return satisfiedWeeks.length / sortedWeekStarts.length;
}

export interface GoalProgressInput {
  linkedTodosDone: { done: boolean }[];
  /** One ratio (0-1) per linked routine, from routineCompletionRatio. */
  linkedRoutineRatios: number[];
  /** Already-computed progress (0-100) of each direct child goal. */
  childGoalProgresses: number[];
  manualProgress: number;
}

/**
 * GOAL-01: a goal's progress (0-100) averages whichever of "linked todos'
 * completion rate", "linked routines' completion rate", and "child goals'
 * progress" actually apply, falling back to the manually-set value only
 * when nothing at all is linked. Progress is never stored — this is always
 * recomputed from the live data, the same way D-day is (see dday.ts).
 */
export function computeGoalProgress(input: GoalProgressInput): number {
  const components: number[] = [];

  if (input.linkedTodosDone.length > 0) {
    const doneCount = input.linkedTodosDone.filter((t) => t.done).length;
    components.push((doneCount / input.linkedTodosDone.length) * 100);
  }
  if (input.linkedRoutineRatios.length > 0) {
    const avg = input.linkedRoutineRatios.reduce((a, b) => a + b, 0) / input.linkedRoutineRatios.length;
    components.push(avg * 100);
  }
  if (input.childGoalProgresses.length > 0) {
    const avg = input.childGoalProgresses.reduce((a, b) => a + b, 0) / input.childGoalProgresses.length;
    components.push(avg);
  }

  if (components.length === 0) return input.manualProgress;
  return Math.round(components.reduce((a, b) => a + b, 0) / components.length);
}

/**
 * GOAL-01: resolves every goal's progress bottom-up (a child's progress is
 * computed before the parent that averages it). `linkedTodosByGoalId` and
 * `linkedRoutineRatiosByGoalId` hold only what's directly linked to each
 * goal id — a parent's own contribution comes entirely from its children's
 * resolved progress, not from re-scanning their links.
 */
export function resolveGoalProgresses(
  goals: Pick<GoalDoc, "id" | "parentGoalId" | "manualProgress">[],
  linkedTodosByGoalId: ReadonlyMap<string, { done: boolean }[]>,
  linkedRoutineRatiosByGoalId: ReadonlyMap<string, number[]>,
): Map<string, number> {
  const childIdsOf = new Map<string, string[]>();
  for (const goal of goals) {
    if (goal.parentGoalId == null) continue;
    const siblings = childIdsOf.get(goal.parentGoalId) ?? [];
    siblings.push(goal.id);
    childIdsOf.set(goal.parentGoalId, siblings);
  }
  const goalById = new Map(goals.map((g) => [g.id, g]));
  const resolved = new Map<string, number>();

  function resolve(id: string, visiting: Set<string>): number {
    const cached = resolved.get(id);
    if (cached !== undefined) return cached;
    if (visiting.has(id)) return 0; // a parent/child cycle shouldn't happen, but never hang if one does

    visiting.add(id);
    const childProgresses = (childIdsOf.get(id) ?? []).map((childId) => resolve(childId, visiting));
    const progress = computeGoalProgress({
      linkedTodosDone: linkedTodosByGoalId.get(id) ?? [],
      linkedRoutineRatios: linkedRoutineRatiosByGoalId.get(id) ?? [],
      childGoalProgresses: childProgresses,
      manualProgress: goalById.get(id)?.manualProgress ?? 0,
    });
    resolved.set(id, progress);
    return progress;
  }

  for (const goal of goals) resolve(goal.id, new Set());
  return resolved;
}

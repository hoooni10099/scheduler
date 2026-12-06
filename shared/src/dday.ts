import { diffInDays, eventDateKST, toKSTDateString } from "./time";

export type DdayStage = "dday" | "d1" | "d2-3" | "none" | "past";

/** PRD 3.2: stage of a date relative to today, purely from the day difference. */
export function ddayStage(diffDays: number): DdayStage {
  if (diffDays < 0) return "past";
  if (diffDays === 0) return "dday";
  if (diffDays === 1) return "d1";
  if (diffDays === 2 || diffDays === 3) return "d2-3";
  return "none";
}

export interface DdayBadge {
  label: string;
  /** "tracked" = 4일 이상 남았지만 trackDday가 켜져 있어 회색 D-N으로 표시 (DDAY-04) */
  stage: DdayStage | "tracked";
}

function ddayLabel(diffDays: number): string {
  return diffDays === 0 ? "D-DAY" : `D-${diffDays}`;
}

/**
 * Badge for an event, given its KST start date and today's KST date.
 * Returns null when nothing should be shown (past events, or 4+ days out
 * without D-day tracking enabled).
 */
export function getEventDdayBadge(
  event: { trackDday: boolean; start: Date },
  todayStr: string,
): DdayBadge | null {
  const startDateStr = eventDateKST(event);
  const diff = diffInDays(todayStr, startDateStr);
  const stage = ddayStage(diff);

  if (stage === "past") return null;
  if (stage === "none") {
    return event.trackDday ? { label: ddayLabel(diff), stage: "tracked" } : null;
  }
  return { label: ddayLabel(diff), stage };
}

/** Badge for a todo's due date (same visual rule as events, per DDAY-01/02). */
export function getTodoDdayBadge(dueDate: string | null, todayStr: string): DdayBadge | null {
  if (dueDate == null) return null;
  const diff = diffInDays(todayStr, dueDate);
  const stage = ddayStage(diff);
  if (stage === "past" || stage === "none") return null;
  return { label: ddayLabel(diff), stage };
}

/**
 * Whether an event is fully over (for 60% opacity dimming) — based on its
 * last day (`end`), not `start`, so a multi-day event ("1박2일") isn't
 * dimmed as "past" while it's still ongoing on its later days.
 */
export function isPastEvent(event: { end: Date }, todayStr: string): boolean {
  return diffInDays(todayStr, toKSTDateString(event.end)) < 0;
}

/** TODO-04: an incomplete todo whose due date has passed. */
export function isOverdueTodo(todo: { dueDate: string | null; done: boolean }, todayStr: string): boolean {
  if (todo.done || todo.dueDate == null) return false;
  return diffInDays(todayStr, todo.dueDate) < 0;
}

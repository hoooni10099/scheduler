import { addDaysToDateString } from "./time";

/** PREP-02: due date = event start date - N days (KST calendar date). */
export function computePrepDueDate(eventStartDateStr: string, offsetDays: number): string {
  return addDaysToDateString(eventStartDateStr, -offsetDays);
}

export interface PrepRecalcTodo {
  id: string;
  linkedEventId: string | null;
  offsetDays: number | null;
  done: boolean;
  dueDate: string | null;
}

/**
 * PREP-03: when an event's start date changes, recompute due dates for its
 * linked, *incomplete* prep todos only. Completed prep todos, and todos not
 * linked to this event, are returned unchanged (same reference).
 */
export function recalcPrepTodosForEventMove<T extends PrepRecalcTodo>(
  todos: readonly T[],
  eventId: string,
  newEventStartDateStr: string,
): T[] {
  return todos.map((todo) => {
    if (todo.linkedEventId !== eventId || todo.offsetDays == null || todo.done) {
      return todo;
    }
    const dueDate = computePrepDueDate(newEventStartDateStr, todo.offsetDays);
    if (dueDate === todo.dueDate) return todo;
    return { ...todo, dueDate };
  });
}

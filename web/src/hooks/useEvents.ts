import { generateRecurringEventInputs, toKSTDateString, type EventDoc } from "@schedule-app/shared";
import { useAuth } from "../context/useAuth";
import { useAppData } from "../context/useAppData";
import {
  createEvent,
  createRecurringEvents,
  deleteEvent,
  restoreEvent,
  type EventInput,
  updateEvent as updateEventRecord,
} from "../data/eventsRepo";
import { deleteEventWithPrepTodos, recalcPrepTodosOnEventMove, type PrepTodoDeleteMode } from "../data/prepSync";

export function useEvents() {
  const { events: allEvents } = useAppData();
  const { user } = useAuth();
  const uid = user?.uid;

  // TRASH: everywhere outside the trash screen itself works with active (non-trashed) events only.
  const events = allEvents.filter((e) => e.deletedAt == null);
  const trashedEvents = allEvents.filter((e) => e.deletedAt != null);

  /** CAL-09: a recurring `input` (non-null `recurrence`) expands into one event per occurrence, all sharing a fresh recurrenceId; returns the first occurrence's id. */
  async function addEvent(input: EventInput): Promise<string> {
    if (!uid) throw new Error("not signed in");
    if (!input.recurrence) return createEvent(uid, input);

    const recurrenceId = crypto.randomUUID();
    const occurrences = generateRecurringEventInputs(input, input.recurrence).map((occurrence) => ({
      ...occurrence,
      recurrenceId,
    }));
    const ids = await createRecurringEvents(uid, occurrences);
    return ids[0];
  }

  /** PREP-03: moving an event's start date recalculates its linked prep todos. */
  async function editEvent(eventId: string, patch: Partial<EventInput>): Promise<void> {
    if (!uid) throw new Error("not signed in");
    await updateEventRecord(uid, eventId, patch);
    if (patch.start) {
      await recalcPrepTodosOnEventMove(uid, eventId, toKSTDateString(patch.start));
    }
  }

  /** PREP-04: cascade deletes, or detaches, the event's linked prep todos, then trashes the event. */
  async function removeEvent(eventId: string, prepTodoMode: PrepTodoDeleteMode): Promise<void> {
    if (!uid) throw new Error("not signed in");
    await deleteEventWithPrepTodos(uid, eventId, prepTodoMode);
  }

  /** TRASH: restores a trashed event back onto the calendar. */
  async function restoreTrashedEvent(eventId: string): Promise<void> {
    if (!uid) throw new Error("not signed in");
    await restoreEvent(uid, eventId);
  }

  /** TRASH: permanently removes an already-trashed event (its prep todos were already resolved when it was trashed). */
  async function purgeTrashedEvent(eventId: string): Promise<void> {
    if (!uid) throw new Error("not signed in");
    await deleteEvent(uid, eventId);
  }

  return { events, trashedEvents, addEvent, editEvent, removeEvent, restoreTrashedEvent, purgeTrashedEvent };
}

export type { EventDoc };

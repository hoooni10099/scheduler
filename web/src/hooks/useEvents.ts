import { toKSTDateString, type EventDoc } from "@schedule-app/shared";
import { useAuth } from "../context/AuthContext";
import { useAppData } from "../context/DataContext";
import { createEvent, type EventInput, updateEvent as updateEventRecord } from "../data/eventsRepo";
import { deleteEventWithPrepTodos, recalcPrepTodosOnEventMove, type PrepTodoDeleteMode } from "../data/prepSync";

export function useEvents() {
  const { events } = useAppData();
  const { user } = useAuth();
  const uid = user?.uid;

  async function addEvent(input: EventInput): Promise<string> {
    if (!uid) throw new Error("not signed in");
    return createEvent(uid, input);
  }

  /** PREP-03: moving an event's start date recalculates its linked prep todos. */
  async function editEvent(eventId: string, patch: Partial<EventInput>): Promise<void> {
    if (!uid) throw new Error("not signed in");
    await updateEventRecord(uid, eventId, patch);
    if (patch.start) {
      await recalcPrepTodosOnEventMove(uid, eventId, toKSTDateString(patch.start));
    }
  }

  /** PREP-04: cascade deletes, or detaches, the event's linked prep todos. */
  async function removeEvent(eventId: string, prepTodoMode: PrepTodoDeleteMode): Promise<void> {
    if (!uid) throw new Error("not signed in");
    await deleteEventWithPrepTodos(uid, eventId, prepTodoMode);
  }

  return { events, addEvent, editEvent, removeEvent };
}

export type { EventDoc };

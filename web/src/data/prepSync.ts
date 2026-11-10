import { doc, writeBatch } from "firebase/firestore";
import { recalcPrepTodosForEventMove } from "@schedule-app/shared";
import { db } from "../firebase";
import { eventsCollection } from "./eventsRepo";
import { getTodosLinkedToEvent, todosCollection } from "./todosRepo";

/** PREP-03: when an event's start date changes, recompute its linked prep todos' due dates. */
export async function recalcPrepTodosOnEventMove(
  uid: string,
  eventId: string,
  newStartDateKST: string,
): Promise<void> {
  const todos = await getTodosLinkedToEvent(uid, eventId);
  const recalculated = recalcPrepTodosForEventMove(todos, eventId, newStartDateKST);

  const batch = writeBatch(db);
  let hasChanges = false;
  todos.forEach((todo, i) => {
    if (recalculated[i] !== todo) {
      batch.update(doc(todosCollection(uid), todo.id), { dueDate: recalculated[i].dueDate });
      hasChanges = true;
    }
  });
  if (hasChanges) await batch.commit();
}

export type PrepTodoDeleteMode = "cascade" | "detach";

/**
 * PREP-04: deletes an event and its linked prep todos according to the
 * chosen mode — "cascade" removes incomplete prep todos along with the
 * event, "detach" turns them into plain todos instead. Completed prep
 * todos are always detached (kept) rather than deleted, as a historical
 * record.
 */
export async function deleteEventWithPrepTodos(
  uid: string,
  eventId: string,
  mode: PrepTodoDeleteMode,
): Promise<void> {
  const todos = await getTodosLinkedToEvent(uid, eventId);
  const batch = writeBatch(db);

  for (const todo of todos) {
    const ref = doc(todosCollection(uid), todo.id);
    if (mode === "cascade" && !todo.done) {
      batch.delete(ref);
    } else {
      batch.update(ref, { linkedEventId: null, offsetDays: null });
    }
  }
  batch.delete(doc(eventsCollection(uid), eventId));

  await batch.commit();
}

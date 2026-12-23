import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  updateDoc,
  writeBatch,
  type CollectionReference,
  type Unsubscribe,
} from "firebase/firestore";
import type { EventDoc, RecurrenceRule } from "@schedule-app/shared";
import { db } from "../firebase";
import { dateToTs, tsToDate } from "./converters";

export type EventInput = Omit<EventDoc, "id" | "createdAt" | "updatedAt">;

interface EventRecord {
  title: string;
  category: EventDoc["category"];
  allDay: boolean;
  start: ReturnType<typeof dateToTs>;
  end: ReturnType<typeof dateToTs>;
  memo: string;
  trackDday: boolean;
  recurrence: RecurrenceRule | null;
  recurrenceId: string | null;
  deletedAt: ReturnType<typeof dateToTs> | null;
  createdAt: ReturnType<typeof dateToTs>;
  updatedAt: ReturnType<typeof dateToTs>;
}

export function eventsCollection(uid: string): CollectionReference {
  return collection(db, "users", uid, "events");
}

/**
 * Returns null for a document missing a usable start/end (e.g. a stray
 * write that stored `null` for one of them). One such document must never
 * be allowed to crash the whole app: every screen that renders events calls
 * date math (toKSTDateString, isPastEvent, ...) that throws on a bad Date,
 * with no error boundary above it. Filtered out in subscribeEvents instead
 * of surfacing a broken event.
 */
function fromRecord(id: string, record: EventRecord): EventDoc | null {
  const start = tsToDate(record.start);
  const end = tsToDate(record.end);
  if (!start || !end) {
    console.warn(`events/${id}: missing start or end, skipping`, record);
    return null;
  }
  return {
    id,
    title: record.title,
    category: record.category,
    allDay: record.allDay,
    start,
    end,
    memo: record.memo,
    trackDday: record.trackDday,
    recurrence: record.recurrence,
    recurrenceId: record.recurrenceId ?? null,
    deletedAt: tsToDate(record.deletedAt) ?? null,
    createdAt: tsToDate(record.createdAt) ?? start,
    updatedAt: tsToDate(record.updatedAt) ?? start,
  };
}

function toPatch(input: Partial<EventInput>): Record<string, unknown> {
  const patch: Record<string, unknown> = { ...input };
  if (input.start) patch.start = dateToTs(input.start);
  if (input.end) patch.end = dateToTs(input.end);
  return patch;
}

export function subscribeEvents(uid: string, onChange: (events: EventDoc[]) => void): Unsubscribe {
  return onSnapshot(eventsCollection(uid), (snapshot) => {
    const events = snapshot.docs
      .map((d) => fromRecord(d.id, d.data() as EventRecord))
      .filter((e): e is EventDoc => e != null);
    onChange(events);
  });
}

export async function createEvent(uid: string, input: EventInput): Promise<string> {
  const now = serverTimestamp();
  const ref = await addDoc(eventsCollection(uid), {
    ...toPatch(input),
    createdAt: now,
    updatedAt: now,
  });
  return ref.id;
}

export async function updateEvent(uid: string, eventId: string, patch: Partial<EventInput>): Promise<void> {
  await updateDoc(doc(eventsCollection(uid), eventId), {
    ...toPatch(patch),
    updatedAt: serverTimestamp(),
  });
}

/** Permanently removes an event document. Used only for purging an already-trashed event. */
export async function deleteEvent(uid: string, eventId: string): Promise<void> {
  await deleteDoc(doc(eventsCollection(uid), eventId));
}

/** Restores a trashed event back onto the calendar. */
export async function restoreEvent(uid: string, eventId: string): Promise<void> {
  await updateDoc(doc(eventsCollection(uid), eventId), { deletedAt: null, updatedAt: serverTimestamp() });
}

/** CAL-09: creates every occurrence of a recurring event as one batch (well under Firestore's 500-op limit — see MAX_RECURRENCE_OCCURRENCES). Returns the created ids in the same order as `occurrences`. */
export async function createRecurringEvents(uid: string, occurrences: EventInput[]): Promise<string[]> {
  const batch = writeBatch(db);
  const now = serverTimestamp();
  const refs = occurrences.map(() => doc(eventsCollection(uid)));
  refs.forEach((ref, i) => {
    batch.set(ref, { ...toPatch(occurrences[i]), createdAt: now, updatedAt: now });
  });
  await batch.commit();
  return refs.map((ref) => ref.id);
}

import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  updateDoc,
  type CollectionReference,
  type Unsubscribe,
} from "firebase/firestore";
import type { EventDoc } from "@schedule-app/shared";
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
  recurrence: string | null;
  createdAt: ReturnType<typeof dateToTs>;
  updatedAt: ReturnType<typeof dateToTs>;
}

export function eventsCollection(uid: string): CollectionReference {
  return collection(db, "users", uid, "events");
}

function fromRecord(id: string, record: EventRecord): EventDoc {
  return {
    id,
    title: record.title,
    category: record.category,
    allDay: record.allDay,
    start: tsToDate(record.start)!,
    end: tsToDate(record.end)!,
    memo: record.memo,
    trackDday: record.trackDday,
    recurrence: record.recurrence,
    createdAt: tsToDate(record.createdAt)!,
    updatedAt: tsToDate(record.updatedAt)!,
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
    onChange(snapshot.docs.map((d) => fromRecord(d.id, d.data() as EventRecord)));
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

export async function deleteEvent(uid: string, eventId: string): Promise<void> {
  await deleteDoc(doc(eventsCollection(uid), eventId));
}

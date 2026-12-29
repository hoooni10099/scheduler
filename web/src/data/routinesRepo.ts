import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
  type CollectionReference,
  type Unsubscribe,
} from "firebase/firestore";
import type { RoutineDoc } from "@schedule-app/shared";
import { db } from "../firebase";
import { tsToDate, dateToTs } from "./converters";

export type RoutineInput = Omit<RoutineDoc, "id" | "createdAt" | "bestStreak">;

interface RoutineRecord {
  title: string;
  category: RoutineDoc["category"];
  repeat: RoutineDoc["repeat"];
  active: boolean;
  bestStreak: number;
  createdAt: ReturnType<typeof dateToTs>;
  goalId: string | null;
}

export function routinesCollection(uid: string): CollectionReference {
  return collection(db, "users", uid, "routines");
}

export function routineLogsCollection(uid: string, routineId: string): CollectionReference {
  return collection(db, "users", uid, "routines", routineId, "logs");
}

function fromRecord(id: string, record: RoutineRecord): RoutineDoc {
  return {
    id,
    title: record.title,
    category: record.category,
    repeat: record.repeat,
    active: record.active,
    bestStreak: record.bestStreak,
    createdAt: tsToDate(record.createdAt)!,
    goalId: record.goalId ?? null,
  };
}

export function subscribeRoutines(uid: string, onChange: (routines: RoutineDoc[]) => void): Unsubscribe {
  return onSnapshot(routinesCollection(uid), (snapshot) => {
    onChange(snapshot.docs.map((d) => fromRecord(d.id, d.data() as RoutineRecord)));
  });
}

export async function createRoutine(uid: string, input: RoutineInput): Promise<string> {
  const ref = await addDoc(routinesCollection(uid), {
    ...input,
    bestStreak: 0,
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateRoutine(
  uid: string,
  routineId: string,
  patch: Partial<Omit<RoutineInput, never>> & { bestStreak?: number },
): Promise<void> {
  await updateDoc(doc(routinesCollection(uid), routineId), { ...patch });
}

export async function deleteRoutine(uid: string, routineId: string): Promise<void> {
  await deleteDoc(doc(routinesCollection(uid), routineId));
}

/** GOAL-01: links (or unlinks, with `goalId: null`) a routine to a goal. */
export async function setRoutineGoal(uid: string, routineId: string, goalId: string | null): Promise<void> {
  await updateDoc(doc(routinesCollection(uid), routineId), { goalId });
}

/** Subscribes to every logged date (YYYY-MM-DD doc id) for a routine. */
export function subscribeRoutineLogs(
  uid: string,
  routineId: string,
  onChange: (doneDates: Set<string>) => void,
): Unsubscribe {
  return onSnapshot(routineLogsCollection(uid, routineId), (snapshot) => {
    onChange(new Set(snapshot.docs.map((d) => d.id)));
  });
}

/** ROUT-02: a single check/uncheck for a given day (doc presence = done). */
export async function setRoutineLogDone(
  uid: string,
  routineId: string,
  dateStr: string,
  done: boolean,
): Promise<void> {
  const ref = doc(routineLogsCollection(uid, routineId), dateStr);
  if (done) {
    await setDoc(ref, { doneAt: serverTimestamp() });
  } else {
    await deleteDoc(ref);
  }
}

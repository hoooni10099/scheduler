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
import type { GoalDoc } from "@schedule-app/shared";
import { db } from "../firebase";
import { dateToTs, tsToDate } from "./converters";

export type GoalInput = Omit<GoalDoc, "id" | "createdAt" | "updatedAt">;

interface GoalRecord {
  title: string;
  period: GoalDoc["period"];
  periodKey: string;
  category: GoalDoc["category"];
  parentGoalId: string | null;
  memo: string;
  status: GoalDoc["status"];
  manualProgress: number;
  createdAt: ReturnType<typeof dateToTs>;
  updatedAt: ReturnType<typeof dateToTs>;
}

export function goalsCollection(uid: string): CollectionReference {
  return collection(db, "users", uid, "goals");
}

function fromRecord(id: string, record: GoalRecord): GoalDoc {
  return {
    id,
    title: record.title,
    period: record.period,
    periodKey: record.periodKey,
    category: record.category,
    parentGoalId: record.parentGoalId,
    memo: record.memo,
    status: record.status,
    manualProgress: record.manualProgress,
    createdAt: tsToDate(record.createdAt)!,
    updatedAt: tsToDate(record.updatedAt)!,
  };
}

export function subscribeGoals(uid: string, onChange: (goals: GoalDoc[]) => void): Unsubscribe {
  return onSnapshot(goalsCollection(uid), (snapshot) => {
    onChange(snapshot.docs.map((d) => fromRecord(d.id, d.data() as GoalRecord)));
  });
}

export async function createGoal(uid: string, input: GoalInput): Promise<string> {
  const now = serverTimestamp();
  const ref = await addDoc(goalsCollection(uid), { ...input, createdAt: now, updatedAt: now });
  return ref.id;
}

export async function updateGoal(uid: string, goalId: string, patch: Partial<GoalInput>): Promise<void> {
  await updateDoc(doc(goalsCollection(uid), goalId), { ...patch, updatedAt: serverTimestamp() });
}

export async function deleteGoal(uid: string, goalId: string): Promise<void> {
  await deleteDoc(doc(goalsCollection(uid), goalId));
}

import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
  type CollectionReference,
  type Unsubscribe,
} from "firebase/firestore";
import type { TodoDoc } from "@schedule-app/shared";
import { db } from "../firebase";
import { dateToTs, tsToDate } from "./converters";

export type TodoInput = Omit<TodoDoc, "id" | "doneAt">;

interface TodoRecord {
  title: string;
  category: TodoDoc["category"];
  dueDate: string | null;
  done: boolean;
  doneAt: ReturnType<typeof dateToTs> | null;
  priority: TodoDoc["priority"];
  order: number;
  memo: string;
  scheduledStart: ReturnType<typeof dateToTs> | null;
  scheduledEnd: ReturnType<typeof dateToTs> | null;
  linkedEventId: string | null;
  offsetDays: number | null;
  goalId: string | null;
}

export function todosCollection(uid: string): CollectionReference {
  return collection(db, "users", uid, "todos");
}

function fromRecord(id: string, record: TodoRecord): TodoDoc {
  return {
    id,
    title: record.title,
    category: record.category,
    dueDate: record.dueDate,
    done: record.done,
    doneAt: tsToDate(record.doneAt),
    priority: record.priority,
    order: record.order,
    memo: record.memo,
    scheduledStart: tsToDate(record.scheduledStart),
    scheduledEnd: tsToDate(record.scheduledEnd),
    linkedEventId: record.linkedEventId,
    offsetDays: record.offsetDays,
    goalId: record.goalId ?? null,
  };
}

function toPatch(input: Partial<TodoInput>): Record<string, unknown> {
  const patch: Record<string, unknown> = { ...input };
  if (input.scheduledStart !== undefined) {
    patch.scheduledStart = input.scheduledStart ? dateToTs(input.scheduledStart) : null;
  }
  if (input.scheduledEnd !== undefined) {
    patch.scheduledEnd = input.scheduledEnd ? dateToTs(input.scheduledEnd) : null;
  }
  return patch;
}

export function subscribeTodos(uid: string, onChange: (todos: TodoDoc[]) => void): Unsubscribe {
  return onSnapshot(todosCollection(uid), (snapshot) => {
    onChange(snapshot.docs.map((d) => fromRecord(d.id, d.data() as TodoRecord)));
  });
}

export async function createTodo(uid: string, input: TodoInput): Promise<string> {
  const ref = await addDoc(todosCollection(uid), { ...toPatch(input), doneAt: null });
  return ref.id;
}

export async function updateTodo(uid: string, todoId: string, patch: Partial<TodoInput>): Promise<void> {
  await updateDoc(doc(todosCollection(uid), todoId), toPatch(patch));
}

export async function setTodoDone(uid: string, todoId: string, done: boolean): Promise<void> {
  await updateDoc(doc(todosCollection(uid), todoId), {
    done,
    doneAt: done ? serverTimestamp() : null,
  });
}

export async function deleteTodo(uid: string, todoId: string): Promise<void> {
  await deleteDoc(doc(todosCollection(uid), todoId));
}

export async function getTodosLinkedToEvent(uid: string, eventId: string): Promise<TodoDoc[]> {
  const snapshot = await getDocs(query(todosCollection(uid), where("linkedEventId", "==", eventId)));
  return snapshot.docs.map((d) => fromRecord(d.id, d.data() as TodoRecord));
}

/** GOAL-01: links (or unlinks, with `goalId: null`) a todo to a goal. */
export async function setTodoGoal(uid: string, todoId: string, goalId: string | null): Promise<void> {
  await updateDoc(doc(todosCollection(uid), todoId), { goalId });
}

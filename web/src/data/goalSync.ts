import { doc, writeBatch } from "firebase/firestore";
import type { GoalDoc, RoutineDoc, TodoDoc } from "@schedule-app/shared";
import { db } from "../firebase";
import { goalsCollection } from "./goalsRepo";
import { todosCollection } from "./todosRepo";
import { routinesCollection } from "./routinesRepo";

/**
 * GOAL-01: deleting a goal must not silently orphan what pointed at it, but
 * it also shouldn't cascade-delete a whole subtree of goals or the todos/
 * routines someone was tracking — so everything that referenced this goal
 * (child goals, linked todos, linked routines) is detached instead, the same
 * "keep the data, drop the link" choice PREP-04 makes for prep todos.
 */
export async function deleteGoalWithLinks(
  uid: string,
  goalId: string,
  childGoals: GoalDoc[],
  linkedTodos: TodoDoc[],
  linkedRoutines: RoutineDoc[],
): Promise<void> {
  const batch = writeBatch(db);

  for (const child of childGoals) {
    batch.update(doc(goalsCollection(uid), child.id), { parentGoalId: null });
  }
  for (const todo of linkedTodos) {
    batch.update(doc(todosCollection(uid), todo.id), { goalId: null });
  }
  for (const routine of linkedRoutines) {
    batch.update(doc(routinesCollection(uid), routine.id), { goalId: null });
  }
  batch.delete(doc(goalsCollection(uid), goalId));

  await batch.commit();
}

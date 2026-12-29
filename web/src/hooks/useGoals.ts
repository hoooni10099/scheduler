import {
  periodRange,
  resolveGoalProgresses,
  routineCompletionRatio,
  type GoalDoc,
  type GoalPeriod,
  type RoutineDoc,
  type TodoDoc,
} from "@schedule-app/shared";
import { useAuth } from "../context/useAuth";
import { useAppData } from "../context/useAppData";
import { useToday } from "../context/useToday";
import { createGoal, type GoalInput, updateGoal } from "../data/goalsRepo";
import { deleteGoalWithLinks } from "../data/goalSync";
import { setTodoGoal } from "../data/todosRepo";
import { setRoutineGoal } from "../data/routinesRepo";

/** GOAL-01: goal CRUD, drill-down lookups, and the live progress rollup. */
export function useGoals() {
  const { goals, todos, routines, routineLogs } = useAppData();
  const { user } = useAuth();
  const today = useToday();
  const uid = user?.uid;

  function requireUid(): string {
    if (!uid) throw new Error("not signed in");
    return uid;
  }

  function todosFor(goalId: string): TodoDoc[] {
    return todos.filter((t) => t.goalId === goalId);
  }

  function routinesFor(goalId: string): RoutineDoc[] {
    return routines.filter((r) => r.goalId === goalId);
  }

  function childrenOf(goalId: string | null): GoalDoc[] {
    return goals.filter((g) => g.parentGoalId === goalId);
  }

  function goalsForPeriod(period: GoalPeriod, periodKey: string): GoalDoc[] {
    return goals.filter((g) => g.period === period && g.periodKey === periodKey);
  }

  const todosByGoalId = new Map<string, { done: boolean }[]>();
  for (const todo of todos) {
    if (!todo.goalId) continue;
    const existing = todosByGoalId.get(todo.goalId) ?? [];
    existing.push({ done: todo.done });
    todosByGoalId.set(todo.goalId, existing);
  }

  const routineRatiosByGoalId = new Map<string, number[]>();
  for (const goal of goals) {
    const linked = routinesFor(goal.id);
    if (linked.length === 0) continue;
    const { start, end } = periodRange(goal.period, goal.periodKey);
    routineRatiosByGoalId.set(
      goal.id,
      linked.map((r) => routineCompletionRatio(r.repeat, routineLogs[r.id] ?? new Set(), start, end)),
    );
  }

  const progresses = resolveGoalProgresses(goals, todosByGoalId, routineRatiosByGoalId);

  function progressOf(goalId: string): number {
    return progresses.get(goalId) ?? 0;
  }

  async function addGoal(input: GoalInput): Promise<string> {
    return createGoal(requireUid(), input);
  }

  async function editGoal(goalId: string, patch: Partial<GoalInput>): Promise<void> {
    await updateGoal(requireUid(), goalId, patch);
  }

  async function removeGoal(goalId: string): Promise<void> {
    const id = requireUid();
    await deleteGoalWithLinks(id, goalId, childrenOf(goalId), todosFor(goalId), routinesFor(goalId));
  }

  async function linkTodo(todoId: string, goalId: string | null): Promise<void> {
    await setTodoGoal(requireUid(), todoId, goalId);
  }

  async function linkRoutine(routineId: string, goalId: string | null): Promise<void> {
    await setRoutineGoal(requireUid(), routineId, goalId);
  }

  return {
    goals,
    today,
    goalsForPeriod,
    childrenOf,
    todosFor,
    routinesFor,
    progressOf,
    addGoal,
    editGoal,
    removeGoal,
    linkTodo,
    linkRoutine,
  };
}

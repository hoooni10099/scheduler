import { currentStreak, nextBestStreak, type RoutineDoc } from "@schedule-app/shared";
import { useAuth } from "../context/useAuth";
import { useAppData } from "../context/useAppData";
import { useToday } from "../context/useToday";
import {
  createRoutine,
  deleteRoutine,
  type RoutineInput,
  setRoutineLogDone,
  updateRoutine,
} from "../data/routinesRepo";

export function useRoutines() {
  const { routines, routineLogs } = useAppData();
  const { user } = useAuth();
  const today = useToday();
  const uid = user?.uid;

  function requireUid(): string {
    if (!uid) throw new Error("not signed in");
    return uid;
  }

  function doneDatesFor(routineId: string): ReadonlySet<string> {
    return routineLogs[routineId] ?? new Set<string>();
  }

  function streakFor(routine: RoutineDoc): number {
    return currentStreak(routine.repeat, doneDatesFor(routine.id), today);
  }

  function isDoneToday(routineId: string): boolean {
    return doneDatesFor(routineId).has(today);
  }

  async function addRoutine(input: RoutineInput): Promise<string> {
    return createRoutine(requireUid(), input);
  }

  async function editRoutine(routineId: string, patch: Partial<RoutineInput>): Promise<void> {
    await updateRoutine(requireUid(), routineId, patch);
  }

  async function removeRoutine(routineId: string): Promise<void> {
    await deleteRoutine(requireUid(), routineId);
  }

  /** ROUT-02: check/uncheck today, and roll the best-streak forward if this is a new high. */
  async function toggleToday(routine: RoutineDoc): Promise<void> {
    const id = requireUid();
    const current = doneDatesFor(routine.id);
    const willBeDone = !current.has(today);

    await setRoutineLogDone(id, routine.id, today, willBeDone);

    const projected = new Set(current);
    if (willBeDone) projected.add(today);
    else projected.delete(today);

    const newCurrentStreak = currentStreak(routine.repeat, projected, today);
    const newBest = nextBestStreak(newCurrentStreak, routine.bestStreak);
    if (newBest !== routine.bestStreak) {
      await updateRoutine(id, routine.id, { bestStreak: newBest });
    }
  }

  return {
    routines,
    routineLogs,
    doneDatesFor,
    streakFor,
    isDoneToday,
    addRoutine,
    editRoutine,
    removeRoutine,
    toggleToday,
  };
}

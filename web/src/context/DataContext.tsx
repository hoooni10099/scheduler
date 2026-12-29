import { useEffect, useState, type ReactNode } from "react";
import type { EventDoc, GoalDoc, RoutineDoc, SettingsDoc, TodoDoc } from "@schedule-app/shared";
import { useAuth } from "./useAuth";
import { subscribeEvents } from "../data/eventsRepo";
import { subscribeTodos } from "../data/todosRepo";
import { subscribeRoutineLogs, subscribeRoutines } from "../data/routinesRepo";
import { subscribeGoals } from "../data/goalsRepo";
import { DEFAULT_SETTINGS, subscribeSettings } from "../data/settingsRepo";
import { DataContext } from "./data-context";

/**
 * Subscribes once per signed-in user to every Firestore collection the app
 * needs, and shares the live results through context — so mounting the
 * same screen twice never opens duplicate listeners.
 */
export function DataProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const uid = user?.uid ?? null;

  const [events, setEvents] = useState<EventDoc[]>([]);
  const [todos, setTodos] = useState<TodoDoc[]>([]);
  const [routines, setRoutines] = useState<RoutineDoc[]>([]);
  const [routineLogs, setRoutineLogs] = useState<Record<string, Set<string>>>({});
  const [settings, setSettings] = useState<SettingsDoc>(DEFAULT_SETTINGS);
  const [goals, setGoals] = useState<GoalDoc[]>([]);

  useEffect(() => {
    if (!uid) {
      setEvents([]);
      setTodos([]);
      setRoutines([]);
      setRoutineLogs({});
      setSettings(DEFAULT_SETTINGS);
      setGoals([]);
      return;
    }
    const unsubscribers = [
      subscribeEvents(uid, setEvents),
      subscribeTodos(uid, setTodos),
      subscribeRoutines(uid, setRoutines),
      subscribeSettings(uid, setSettings),
      subscribeGoals(uid, setGoals),
    ];
    return () => unsubscribers.forEach((unsub) => unsub());
  }, [uid]);

  useEffect(() => {
    if (!uid) return;
    const unsubscribers = routines.map((routine) =>
      subscribeRoutineLogs(uid, routine.id, (doneDates) => {
        setRoutineLogs((prev) => ({ ...prev, [routine.id]: doneDates }));
      }),
    );
    return () => unsubscribers.forEach((unsub) => unsub());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uid, routines.map((r) => r.id).join(",")]);

  return (
    <DataContext.Provider value={{ events, todos, routines, routineLogs, settings, goals }}>
      {children}
    </DataContext.Provider>
  );
}

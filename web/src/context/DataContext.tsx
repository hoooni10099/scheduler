import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { EventDoc, RoutineDoc, SettingsDoc, TodoDoc } from "@schedule-app/shared";
import { useAuth } from "./AuthContext";
import { subscribeEvents } from "../data/eventsRepo";
import { subscribeTodos } from "../data/todosRepo";
import { subscribeRoutineLogs, subscribeRoutines } from "../data/routinesRepo";
import { DEFAULT_SETTINGS, subscribeSettings } from "../data/settingsRepo";

interface DataContextValue {
  events: EventDoc[];
  todos: TodoDoc[];
  routines: RoutineDoc[];
  routineLogs: Record<string, Set<string>>;
  settings: SettingsDoc;
}

const DataContext = createContext<DataContextValue | null>(null);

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

  useEffect(() => {
    if (!uid) {
      setEvents([]);
      setTodos([]);
      setRoutines([]);
      setRoutineLogs({});
      setSettings(DEFAULT_SETTINGS);
      return;
    }
    const unsubscribers = [
      subscribeEvents(uid, setEvents),
      subscribeTodos(uid, setTodos),
      subscribeRoutines(uid, setRoutines),
      subscribeSettings(uid, setSettings),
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
    <DataContext.Provider value={{ events, todos, routines, routineLogs, settings }}>
      {children}
    </DataContext.Provider>
  );
}

export function useAppData(): DataContextValue {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error("useAppData must be used within a DataProvider");
  return ctx;
}

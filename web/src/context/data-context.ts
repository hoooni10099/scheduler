import { createContext } from "react";
import type { EventDoc, RoutineDoc, SettingsDoc, TodoDoc } from "@schedule-app/shared";

export interface DataContextValue {
  events: EventDoc[];
  todos: TodoDoc[];
  routines: RoutineDoc[];
  routineLogs: Record<string, Set<string>>;
  settings: SettingsDoc;
}

export const DataContext = createContext<DataContextValue | null>(null);

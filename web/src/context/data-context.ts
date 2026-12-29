import { createContext } from "react";
import type { EventDoc, GoalDoc, RoutineDoc, SettingsDoc, TodoDoc } from "@schedule-app/shared";

export interface DataContextValue {
  events: EventDoc[];
  todos: TodoDoc[];
  routines: RoutineDoc[];
  routineLogs: Record<string, Set<string>>;
  settings: SettingsDoc;
  goals: GoalDoc[];
}

export const DataContext = createContext<DataContextValue | null>(null);

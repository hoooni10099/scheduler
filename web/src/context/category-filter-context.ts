import { createContext } from "react";
import type { CategoryFilter } from "@schedule-app/shared";

export interface CategoryFilterContextValue {
  filter: CategoryFilter;
  setFilter: (filter: CategoryFilter) => void;
}

export const CategoryFilterContext = createContext<CategoryFilterContextValue | null>(null);

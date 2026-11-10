import { createContext, useContext, useState, type ReactNode } from "react";
import type { CategoryFilter } from "@schedule-app/shared";

interface CategoryFilterContextValue {
  filter: CategoryFilter;
  setFilter: (filter: CategoryFilter) => void;
}

const CategoryFilterContext = createContext<CategoryFilterContextValue | null>(null);

/** CAL-05: 전체/개인/업무 탭 — 캘린더, To-do, 루틴, 사이드바에 모두 적용되는 공유 상태. */
export function CategoryFilterProvider({ children }: { children: ReactNode }) {
  const [filter, setFilter] = useState<CategoryFilter>("all");
  return (
    <CategoryFilterContext.Provider value={{ filter, setFilter }}>{children}</CategoryFilterContext.Provider>
  );
}

export function useCategoryFilter(): CategoryFilterContextValue {
  const ctx = useContext(CategoryFilterContext);
  if (!ctx) throw new Error("useCategoryFilter must be used within a CategoryFilterProvider");
  return ctx;
}

export function matchesCategoryFilter(filter: CategoryFilter, category: "personal" | "work"): boolean {
  return filter === "all" || filter === category;
}

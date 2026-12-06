import { useState, type ReactNode } from "react";
import type { CategoryFilter } from "@schedule-app/shared";
import { CategoryFilterContext } from "./category-filter-context";

/** CAL-05: 전체/개인/업무 탭 — 캘린더, To-do, 루틴, 사이드바에 모두 적용되는 공유 상태. */
export function CategoryFilterProvider({ children }: { children: ReactNode }) {
  const [filter, setFilter] = useState<CategoryFilter>("all");
  return (
    <CategoryFilterContext.Provider value={{ filter, setFilter }}>{children}</CategoryFilterContext.Provider>
  );
}

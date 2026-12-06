import { useContext } from "react";
import type { CategoryFilter } from "@schedule-app/shared";
import { CategoryFilterContext, type CategoryFilterContextValue } from "./category-filter-context";

export function useCategoryFilter(): CategoryFilterContextValue {
  const ctx = useContext(CategoryFilterContext);
  if (!ctx) throw new Error("useCategoryFilter must be used within a CategoryFilterProvider");
  return ctx;
}

export function matchesCategoryFilter(filter: CategoryFilter, category: "personal" | "work"): boolean {
  return filter === "all" || filter === category;
}

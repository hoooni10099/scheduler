import type { CategoryFilter } from "@schedule-app/shared";
import { useCategoryFilter } from "../../context/CategoryFilterContext";

const TABS: { value: CategoryFilter; label: string }[] = [
  { value: "all", label: "전체" },
  { value: "personal", label: "개인" },
  { value: "work", label: "업무" },
];

/** CAL-05: 전체/개인/업무 탭 — 캘린더, To-do, 루틴, 사이드바에 모두 적용. */
export function CategoryTabs() {
  const { filter, setFilter } = useCategoryFilter();

  return (
    <div className="flex items-center gap-1 rounded-md bg-gray-100 p-0.5">
      {TABS.map((tab) => (
        <button
          key={tab.value}
          type="button"
          onClick={() => setFilter(tab.value)}
          aria-pressed={filter === tab.value}
          className={`rounded px-2.5 py-1 text-sm font-medium transition-colors ${
            filter === tab.value ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

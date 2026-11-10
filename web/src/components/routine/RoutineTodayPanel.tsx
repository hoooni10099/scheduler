import { matchesCategoryFilter, useCategoryFilter } from "../../context/CategoryFilterContext";
import { useRoutines } from "../../hooks/useRoutines";

const CATEGORY_DOT = {
  personal: "bg-[var(--color-category-personal)]",
  work: "bg-[var(--color-category-work)]",
} as const;

/** ROUT-02: 오늘의 루틴 — To-do 패널 상단에서 체크, 연속 기록 표시. */
export function RoutineTodayPanel() {
  const { routines, streakFor, isDoneToday, toggleToday } = useRoutines();
  const { filter } = useCategoryFilter();

  const active = routines.filter((r) => r.active && matchesCategoryFilter(filter, r.category));
  if (active.length === 0) return null;

  return (
    <div className="border-b border-gray-100 pb-3">
      <h2 className="mb-1.5 text-xs font-semibold text-gray-500">오늘의 루틴</h2>
      <ul className="space-y-1">
        {active.map((routine) => (
          <li key={routine.id} className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={isDoneToday(routine.id)} onChange={() => void toggleToday(routine)} />
            <span className={`h-1.5 w-1.5 flex-none rounded-full ${CATEGORY_DOT[routine.category]}`} />
            <span className="flex-1 truncate text-gray-800">{routine.title}</span>
            <span className="text-xs text-gray-400">
              {streakFor(routine)}
              {routine.repeat.type === "weekdays" ? "일째" : "주째"}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

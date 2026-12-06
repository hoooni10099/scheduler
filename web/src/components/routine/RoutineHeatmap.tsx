import { addDaysToDateString, startOfWeekMonday } from "@schedule-app/shared";
import { useToday } from "../../context/useToday";

const WEEKS = 12;

/** ROUT-05: 최근 12주 달력 히트맵. */
export function RoutineHeatmap({ doneDates }: { doneDates: ReadonlySet<string> }) {
  const today = useToday();
  const currentWeekStart = startOfWeekMonday(today);
  const firstWeekStart = addDaysToDateString(currentWeekStart, -(WEEKS - 1) * 7);

  const weeks = Array.from({ length: WEEKS }, (_, w) => {
    const weekStart = addDaysToDateString(firstWeekStart, w * 7);
    return Array.from({ length: 7 }, (_, d) => addDaysToDateString(weekStart, d));
  });

  return (
    <div className="flex gap-0.5">
      {weeks.map((week, i) => (
        <div key={i} className="flex flex-col gap-0.5">
          {week.map((dateStr) => (
            <div
              key={dateStr}
              title={dateStr}
              className={`h-2.5 w-2.5 rounded-sm ${doneDates.has(dateStr) ? "bg-[var(--color-category-work)]" : "bg-gray-100"}`}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

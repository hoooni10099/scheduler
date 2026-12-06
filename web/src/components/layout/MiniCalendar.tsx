import { useState } from "react";
import { todayKST } from "@schedule-app/shared";
import { useToday } from "../../context/useToday";

const WEEKDAY_LABELS = ["일", "월", "화", "수", "목", "금", "토"];

interface MiniCalendarProps {
  onSelectDate: (dateStr: string) => void;
}

function daysInMonth(year: number, month1to12: number): number {
  return new Date(Date.UTC(year, month1to12, 0)).getUTCDate();
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

export function MiniCalendar({ onSelectDate }: MiniCalendarProps) {
  const today = useToday();
  // Month shown on open; doesn't jump to the new month just because the
  // date rolled over at midnight while this stayed mounted.
  const [cursor, setCursor] = useState(() => {
    const [y, m] = todayKST().split("-").map(Number);
    return { year: y, month: m }; // month: 1-12
  });

  const firstWeekday = new Date(Date.UTC(cursor.year, cursor.month - 1, 1)).getUTCDay();
  const totalDays = daysInMonth(cursor.year, cursor.month);
  const cells: (string | null)[] = [
    ...Array<null>(firstWeekday).fill(null),
    ...Array.from({ length: totalDays }, (_, i) => `${cursor.year}-${pad2(cursor.month)}-${pad2(i + 1)}`),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  function goToMonth(delta: number) {
    const base = cursor.month - 1 + delta;
    const year = cursor.year + Math.floor(base / 12);
    const month = ((base % 12) + 12) % 12;
    setCursor({ year, month: month + 1 });
  }

  return (
    <div className="select-none">
      <div className="mb-1.5 flex items-center justify-between">
        <button type="button" onClick={() => goToMonth(-1)} aria-label="이전 달" className="px-1 text-gray-400 hover:text-gray-600">
          ◀
        </button>
        <span className="text-xs font-medium text-gray-600">
          {cursor.year}.{pad2(cursor.month)}
        </span>
        <button type="button" onClick={() => goToMonth(1)} aria-label="다음 달" className="px-1 text-gray-400 hover:text-gray-600">
          ▶
        </button>
      </div>
      <div className="grid grid-cols-7 gap-y-1 text-center text-[11px]">
        {WEEKDAY_LABELS.map((w) => (
          <span key={w} className="text-gray-400">
            {w}
          </span>
        ))}
        {cells.map((dateStr, i) =>
          dateStr ? (
            <button
              key={dateStr}
              type="button"
              onClick={() => onSelectDate(dateStr)}
              className={`mx-auto flex h-6 w-6 items-center justify-center rounded-full ${
                dateStr === today ? "bg-[var(--color-today-circle)] text-white" : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              {Number(dateStr.slice(-2))}
            </button>
          ) : (
            <span key={`empty-${i}`} />
          ),
        )}
      </div>
    </div>
  );
}

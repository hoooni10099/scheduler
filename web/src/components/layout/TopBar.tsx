import { Link } from "react-router-dom";
import type { CalendarViewMode } from "../calendar/CalendarView";
import { CategoryTabs } from "../common/CategoryTabs";

const VIEW_LABEL: Record<CalendarViewMode, string> = {
  dayGridMonth: "월",
  timeGridWeek: "주",
  timeGridDay: "일",
};

interface TopBarProps {
  title: string;
  view: CalendarViewMode;
  onToday: () => void;
  onPrev: () => void;
  onNext: () => void;
  onViewChange: (view: CalendarViewMode) => void;
}

export function TopBar({ title, view, onToday, onPrev, onNext, onViewChange }: TopBarProps) {
  return (
    <header className="flex h-auto min-h-14 flex-none flex-wrap items-center gap-2 border-b border-gray-200 px-3 py-2 md:gap-3 md:px-4">
      <span className="hidden text-base font-semibold text-gray-900 sm:inline">스케줄 관리</span>

      <button type="button" onClick={onToday} className="rounded border border-gray-300 px-2.5 py-1 text-sm hover:bg-gray-50">
        오늘
      </button>
      <div className="flex items-center gap-1">
        <button type="button" onClick={onPrev} aria-label="이전" className="rounded px-1.5 py-1 text-gray-500 hover:bg-gray-100">
          ◀
        </button>
        <button type="button" onClick={onNext} aria-label="다음" className="rounded px-1.5 py-1 text-gray-500 hover:bg-gray-100">
          ▶
        </button>
      </div>
      <h1 className="text-sm font-medium text-gray-700">{title}</h1>

      <div className="flex flex-wrap items-center gap-2 md:ml-auto md:gap-3">
        <CategoryTabs />
        <div className="flex items-center gap-1 rounded-md bg-gray-100 p-0.5">
          {(Object.keys(VIEW_LABEL) as CalendarViewMode[]).map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => onViewChange(v)}
              aria-pressed={view === v}
              className={`rounded px-2.5 py-1 text-sm font-medium ${
                view === v ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"
              }`}
            >
              {VIEW_LABEL[v]}
            </button>
          ))}
        </div>
        <Link to="/weekly" className="text-sm text-gray-500 hover:text-gray-700">
          주간 미리보기
        </Link>
        <Link to="/routines" className="text-sm text-gray-500 hover:text-gray-700">
          루틴
        </Link>
        <Link to="/goals" className="text-sm text-gray-500 hover:text-gray-700">
          목표
        </Link>
        <Link to="/trash" className="text-sm text-gray-500 hover:text-gray-700">
          휴지통
        </Link>
        <Link to="/settings" aria-label="설정" className="text-gray-400 hover:text-gray-600">
          ⚙
        </Link>
      </div>
    </header>
  );
}

import { getTodoDdayBadge, isOverdueTodo, type TodoDoc } from "@schedule-app/shared";
import { DdayBadge, OverdueBadge } from "../common/DdayBadge";
import { useToday } from "../../context/useToday";
import { ScheduleTimeButton } from "./ScheduleTimeButton";

const CATEGORY_DOT = {
  personal: "bg-[var(--color-category-personal)]",
  work: "bg-[var(--color-category-work)]",
} as const;

interface TodoItemProps {
  todo: TodoDoc;
  linkedEventTitle?: string | null;
  onToggleDone: (done: boolean) => void;
  onDelete: () => void;
  onSchedule: (start: Date) => void;
  onUnschedule: () => void;
}

function formatScheduledTime(date: Date): string {
  return new Intl.DateTimeFormat("ko-KR", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Seoul" }).format(date);
}

export function TodoItem({ todo, linkedEventTitle, onToggleDone, onDelete, onSchedule, onUnschedule }: TodoItemProps) {
  const today = useToday();
  const badge = getTodoDdayBadge(todo.dueDate, today);
  const overdue = isOverdueTodo(todo, today);
  const isScheduled = todo.scheduledStart != null;

  return (
    <li
      className={`flex items-center gap-2 rounded px-1.5 py-1.5 text-sm ${!isScheduled && !todo.done ? "js-draggable-todo cursor-grab" : ""}`}
      data-todo-id={todo.id}
      data-title={todo.title}
    >
      <input type="checkbox" checked={todo.done} onChange={(e) => onToggleDone(e.target.checked)} />
      <span className={`h-1.5 w-1.5 flex-none rounded-full ${CATEGORY_DOT[todo.category]}`} />
      <span className={todo.done ? "flex-1 truncate text-gray-400 line-through" : "flex-1 truncate text-gray-800"}>
        {todo.title}
        {linkedEventTitle && <span className="ml-1 text-xs text-gray-400">↳ {linkedEventTitle}</span>}
      </span>

      {badge && <DdayBadge badge={badge} />}
      {overdue && <OverdueBadge />}

      {isScheduled && todo.scheduledStart ? (
        <span className="flex items-center gap-1 text-xs text-gray-500">
          {formatScheduledTime(todo.scheduledStart)}
          <button type="button" onClick={onUnschedule} className="text-gray-400 hover:text-red-500">
            배치 해제
          </button>
        </span>
      ) : (
        !todo.done && <ScheduleTimeButton defaultDate={todo.dueDate} onSchedule={onSchedule} />
      )}

      <button type="button" onClick={onDelete} aria-label="삭제" className="text-gray-300 hover:text-red-500">
        ✕
      </button>
    </li>
  );
}

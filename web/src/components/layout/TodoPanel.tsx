import { useEffect, useRef, useState } from "react";
import { Draggable } from "@fullcalendar/interaction";
import { addDaysToDateString, startOfWeekMonday, type EventDoc, type TodoDoc } from "@schedule-app/shared";
import { AddTodoForm } from "../todo/AddTodoForm";
import { TodoFilterTabs, type TodoFilter } from "../todo/TodoFilterTabs";
import { TodoItem } from "../todo/TodoItem";
import { RoutineTodayPanel } from "../routine/RoutineTodayPanel";
import { useCategoryFilter, matchesCategoryFilter } from "../../context/useCategoryFilter";
import { useToday } from "../../context/useToday";
import { useTodos } from "../../hooks/useTodos";
import { useIsMobile } from "../../hooks/useMediaQuery";

interface TodoPanelProps {
  events: EventDoc[];
  /** PRD 4: 768px 미만에서는 하단 탭 안에 전체 너비로 표시. */
  mobile?: boolean;
}

function matchesFilter(todo: TodoDoc, filterValue: TodoFilter, today: string, weekStart: string, weekEnd: string): boolean {
  if (filterValue === "done") return todo.done;
  if (filterValue === "today") return todo.dueDate === today;
  if (filterValue === "week") return todo.dueDate != null && todo.dueDate >= weekStart && todo.dueDate <= weekEnd;
  return true; // 'all'
}

export function TodoPanel({ events, mobile }: TodoPanelProps) {
  const { todos, toggleDone, removeTodo, scheduleOnCalendar, unschedule } = useTodos();
  const { filter: categoryFilter } = useCategoryFilter();
  const [filter, setFilter] = useState<TodoFilter>("today");
  const listRef = useRef<HTMLUListElement | null>(null);
  const isMobile = useIsMobile();

  useEffect(() => {
    if (isMobile || !listRef.current) return;
    const draggable = new Draggable(listRef.current, {
      itemSelector: ".js-draggable-todo",
      eventData: (el) => ({ title: el.dataset.title ?? "", duration: "01:00" }),
    });
    return () => draggable.destroy();
  }, [isMobile]);

  const today = useToday();
  const weekStart = startOfWeekMonday(today);
  const weekEnd = addDaysToDateString(weekStart, 6);

  const visible = todos
    .filter((t) => matchesCategoryFilter(categoryFilter, t.category))
    .filter((t) => matchesFilter(t, filter, today, weekStart, weekEnd))
    .sort((a, b) => {
      if (a.done !== b.done) return a.done ? 1 : -1;
      return (a.dueDate ?? "9999-99-99").localeCompare(b.dueDate ?? "9999-99-99") || a.order - b.order;
    });

  function eventTitleFor(todo: TodoDoc): string | null {
    if (!todo.linkedEventId) return null;
    return events.find((e) => e.id === todo.linkedEventId)?.title ?? null;
  }

  return (
    <aside
      className={
        mobile
          ? "flex w-full flex-1 flex-col gap-3 overflow-y-auto p-3"
          : "flex w-80 flex-none flex-col gap-3 overflow-y-auto border-l border-gray-200 p-3"
      }
    >
      <RoutineTodayPanel />
      <AddTodoForm />
      <TodoFilterTabs value={filter} onChange={setFilter} />

      <ul ref={listRef} className="flex-1 divide-y divide-gray-100">
        {visible.length === 0 && <li className="py-4 text-center text-xs text-gray-400">할 일이 없어요.</li>}
        {visible.map((todo) => (
          <TodoItem
            key={todo.id}
            todo={todo}
            linkedEventTitle={eventTitleFor(todo)}
            onToggleDone={(done) => void toggleDone(todo.id, done)}
            onDelete={() => void removeTodo(todo.id)}
            onSchedule={(start) => void scheduleOnCalendar(todo.id, start)}
            onUnschedule={() => void unschedule(todo.id)}
          />
        ))}
      </ul>
    </aside>
  );
}

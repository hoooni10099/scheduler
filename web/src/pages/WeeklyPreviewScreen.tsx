import { Link } from "react-router-dom";
import {
  addDaysToDateString,
  eventDateKST,
  startOfWeekMonday,
  weekdayOf,
  type EventDoc,
  type RepeatRule,
  type RoutineDoc,
  type TodoDoc,
} from "@schedule-app/shared";
import { useEvents } from "../hooks/useEvents";
import { useTodos } from "../hooks/useTodos";
import { useRoutines } from "../hooks/useRoutines";
import { useToday } from "../context/useToday";

const WEEKDAY_LABELS = ["일", "월", "화", "수", "목", "금", "토"];
const CATEGORY_LABEL = { personal: "개인", work: "업무" } as const;

function formatRangeLabel(start: string, end: string): string {
  const label = (d: string) => `${Number(d.slice(5, 7))}/${Number(d.slice(8, 10))}(${WEEKDAY_LABELS[weekdayOf(d)]})`;
  return `${label(start)} ~ ${label(end)}`;
}

function weeklyRoutineStat(routine: RoutineDoc, doneDates: ReadonlySet<string>, weekStart: string): { done: number; total: number } {
  const weekDates = Array.from({ length: 7 }, (_, i) => addDaysToDateString(weekStart, i));
  if (routine.repeat.type === "timesPerWeek") {
    return { done: weekDates.filter((d) => doneDates.has(d)).length, total: routine.repeat.times };
  }
  const scheduled = weekDates.filter((d) => (routine.repeat as Extract<RepeatRule, { type: "weekdays" }>).days.includes(weekdayOf(d)));
  return { done: scheduled.filter((d) => doneDates.has(d)).length, total: scheduled.length };
}

export function WeeklyPreviewScreen() {
  const { events } = useEvents();
  const { todos } = useTodos();
  const { routines, doneDatesFor } = useRoutines();

  const today = useToday();
  const currentWeekStart = startOfWeekMonday(today);
  const currentWeekEnd = addDaysToDateString(currentWeekStart, 6);
  const nextWeekStart = addDaysToDateString(currentWeekStart, 7);
  const nextWeekEnd = addDaysToDateString(nextWeekStart, 6);

  const weekEvents = events
    .filter((e) => {
      const d = eventDateKST(e);
      return d >= nextWeekStart && d <= nextWeekEnd;
    })
    .sort((a, b) => eventDateKST(a).localeCompare(eventDateKST(b)));

  const dueTodos = todos
    .filter((t) => !t.done && t.dueDate != null && t.dueDate >= nextWeekStart && t.dueDate <= nextWeekEnd)
    .sort((a, b) => (a.dueDate as string).localeCompare(b.dueDate as string));

  const thisWeekDueTodos = todos.filter((t) => t.dueDate != null && t.dueDate >= currentWeekStart && t.dueDate <= currentWeekEnd);
  const todoCompletion = { done: thisWeekDueTodos.filter((t) => t.done).length, total: thisWeekDueTodos.length };

  function prepProgressFor(eventId: string) {
    const linked = todos.filter((t) => t.linkedEventId === eventId);
    return linked.length > 0 ? { done: linked.filter((t) => t.done).length, total: linked.length } : null;
  }

  function eventTitleFor(todo: TodoDoc) {
    return todo.linkedEventId ? events.find((e: EventDoc) => e.id === todo.linkedEventId)?.title : undefined;
  }

  return (
    <div className="mx-auto max-w-2xl p-6">
      <div className="mb-4 flex items-center gap-3">
        <Link to="/" className="text-sm text-gray-400 hover:text-gray-600">
          ← 메인으로
        </Link>
        <h1 className="text-lg font-semibold text-gray-900">다음 주 미리보기 {formatRangeLabel(nextWeekStart, nextWeekEnd)}</h1>
      </div>

      <p className="mb-5 text-sm text-gray-600">
        이번 주: 할 일 {todoCompletion.done}/{todoCompletion.total} 완료
        {routines.length > 0 && (
          <>
            {" · 루틴 "}
            {routines
              .filter((r) => r.active)
              .map((r) => {
                const stat = weeklyRoutineStat(r, doneDatesFor(r.id), currentWeekStart);
                return `${r.title} ${stat.done}/${stat.total}`;
              })
              .join(", ")}
          </>
        )}
      </p>

      <section className="mb-5">
        <h2 className="mb-2 text-xs font-semibold text-gray-500">다음 주 일정</h2>
        {weekEvents.length === 0 ? (
          <p className="text-sm text-gray-400">다음 주 등록된 일정이 없어요.</p>
        ) : (
          <ul className="space-y-1 text-sm">
            {weekEvents.map((e) => {
              const prep = prepProgressFor(e.id);
              return (
                <li key={e.id} className="flex items-center gap-2">
                  <span className="w-6 flex-none text-gray-400">{WEEKDAY_LABELS[weekdayOf(eventDateKST(e))]}</span>
                  <span className="rounded bg-gray-100 px-1 text-xs text-gray-500">{CATEGORY_LABEL[e.category]}</span>
                  <span className="truncate text-gray-800">{e.title}</span>
                  {prep && (
                    <span className="text-xs text-gray-400">
                      (준비 {prep.done}/{prep.total})
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section>
        <h2 className="mb-2 text-xs font-semibold text-gray-500">다음 주 마감 할 일</h2>
        {dueTodos.length === 0 ? (
          <p className="text-sm text-gray-400">다음 주 마감인 할 일이 없어요.</p>
        ) : (
          <ul className="space-y-1 text-sm">
            {dueTodos.map((t) => (
              <li key={t.id} className="flex items-center gap-2">
                <span className="text-gray-800">{t.title}</span>
                <span className="text-xs text-gray-400">({WEEKDAY_LABELS[weekdayOf(t.dueDate as string)]})</span>
                {eventTitleFor(t) && <span className="text-xs text-gray-400">↳ {eventTitleFor(t)}</span>}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

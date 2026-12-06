import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin, { type DropArg } from "@fullcalendar/interaction";
import FullCalendar from "@fullcalendar/react";
import timeGridPlugin from "@fullcalendar/timegrid";
import type { CalendarApi, DateSelectArg, EventApi, EventClickArg, EventDropArg } from "@fullcalendar/core";
import type { EventResizeDoneArg } from "@fullcalendar/interaction";
import { useEffect, useRef } from "react";
import { getEventDdayBadge, isPastEvent, kstWallTimeToInstant, type EventDoc, type TodoDoc } from "@schedule-app/shared";
import { matchesCategoryFilter, useCategoryFilter } from "../../context/useCategoryFilter";
import { useToday } from "../../context/useToday";

export type CalendarViewMode = "dayGridMonth" | "timeGridWeek" | "timeGridDay";

interface CalendarViewProps {
  events: EventDoc[];
  todos: TodoDoc[];
  view: CalendarViewMode;
  onApiReady: (api: CalendarApi) => void;
  onTitleChange: (title: string) => void;
  onDateClick: (dateStr: string, hasTime: boolean) => void;
  onEventClick: (eventId: string) => void;
  onExternalTodoDrop: (todoId: string, date: Date, allDay: boolean) => void;
  onTodoMove: (todoId: string, newStart: Date) => void;
  onTodoResize: (todoId: string, newEnd: Date) => void;
  onToggleTodoDone: (todoId: string, done: boolean) => void;
  onUnscheduleTodo: (todoId: string) => void;
  onClearTodoDueDate: (todoId: string) => void;
  /** CAL-08: drag-moved or resized in week/day view. */
  onEventChange: (eventId: string, newStart: Date, newEnd: Date) => void;
}

/**
 * Reads an (possibly moved/resized) FullCalendar event back into our stored
 * start/end convention: `end` is inclusive (the last day) for all-day
 * events, one day before FullCalendar's own exclusive end.
 */
function toStoredEventTimes(fcEvent: EventApi): { start: Date; end: Date } {
  const start = fcEvent.start!;
  const end = fcEvent.allDay ? new Date(fcEvent.end!.getTime() - 24 * 60 * 60 * 1000) : fcEvent.end!;
  return { start, end };
}

const CATEGORY_BG = {
  personal: "var(--color-category-personal)",
  work: "var(--color-category-work)",
} as const;

const TODO_FC_ID_PREFIX = "todo-";

export function CalendarView({
  events,
  todos,
  view,
  onApiReady,
  onTitleChange,
  onDateClick,
  onEventClick,
  onExternalTodoDrop,
  onTodoMove,
  onTodoResize,
  onToggleTodoDone,
  onUnscheduleTodo,
  onClearTodoDueDate,
  onEventChange,
}: CalendarViewProps) {
  const { filter } = useCategoryFilter();
  const calendarRef = useRef<FullCalendar | null>(null);

  useEffect(() => {
    const api = calendarRef.current?.getApi();
    if (api) onApiReady(api);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    calendarRef.current?.getApi().changeView(view);
  }, [view]);

  const today = useToday();
  // CAL-08: drag-to-move / resize is week·day view only, not month view
  // (which uses click-to-open-the-modal for editing, per CAL-03/04).
  const eventsEditable = view !== "dayGridMonth";

  const eventFcItems = events
    .filter((e) => matchesCategoryFilter(filter, e.category))
    .map((e) => {
      const badge = getEventDdayBadge(e, today);
      const past = isPastEvent(e, today);
      return {
        id: e.id,
        title: e.title,
        start: e.start,
        // Stored `end` is the event's last day (inclusive), at KST midnight;
        // FullCalendar wants an exclusive end, one day after that, for
        // all-day events — this is what actually draws a multi-day event
        // ("1박2일") as a continuous bar instead of clamping it to one day.
        end: e.allDay ? new Date(e.end.getTime() + 24 * 60 * 60 * 1000) : e.end,
        allDay: e.allDay,
        editable: eventsEditable,
        durationEditable: eventsEditable,
        backgroundColor: CATEGORY_BG[e.category],
        borderColor: badge && (badge.stage === "dday" || badge.stage === "d1") ? "#dc2626" : CATEGORY_BG[e.category],
        classNames: past ? ["opacity-60"] : [],
        extendedProps: { kind: "event" as const, ddayLabel: badge?.label },
      };
    });

  // BLOCK-01/06: time-blocked todos — a specific start/end, draggable and resizable on the calendar.
  const scheduledTodoFcItems = todos
    .filter((t) => matchesCategoryFilter(filter, t.category) && t.scheduledStart && t.scheduledEnd)
    .map((t) => ({
      id: `${TODO_FC_ID_PREFIX}${t.id}`,
      title: t.title,
      start: t.scheduledStart!,
      end: t.scheduledEnd!,
      allDay: false,
      editable: true,
      durationEditable: true,
      backgroundColor: "#fff",
      borderColor: CATEGORY_BG[t.category],
      textColor: "#374151",
      classNames: ["todo-chip", "border-dashed"],
      extendedProps: { kind: "todo" as const, todoId: t.id, done: t.done, allDayTodo: false },
    }));

  // BLOCK-02/03: due-date-only todos (e.g. dropped on a month-view day cell) —
  // no specific time, so they render as an all-day chip on their due date.
  const dueDateTodoFcItems = todos
    .filter((t) => matchesCategoryFilter(filter, t.category) && t.dueDate != null && !t.scheduledStart)
    .map((t) => {
      const start = kstWallTimeToInstant(t.dueDate!, "00:00");
      return {
        id: `${TODO_FC_ID_PREFIX}${t.id}`,
        title: t.title,
        start,
        end: new Date(start.getTime() + 24 * 60 * 60 * 1000),
        allDay: true,
        editable: false,
        backgroundColor: "#fff",
        borderColor: CATEGORY_BG[t.category],
        textColor: "#374151",
        classNames: ["todo-chip", "border-dashed"],
        extendedProps: { kind: "todo" as const, todoId: t.id, done: t.done, allDayTodo: true },
      };
    });

  return (
    <FullCalendar
      ref={calendarRef}
      plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
      initialView={view}
      headerToolbar={false}
      height="100%"
      snapDuration="00:15:00"
      events={[...eventFcItems, ...scheduledTodoFcItems, ...dueDateTodoFcItems]}
      datesSet={(arg) => onTitleChange(arg.view.title)}
      dateClick={(arg) => onDateClick(arg.dateStr, !arg.allDay)}
      eventClick={(arg: EventClickArg) => {
        if (arg.event.extendedProps.kind === "todo") return; // handled via checkbox/unschedule buttons
        onEventClick(arg.event.id);
      }}
      select={(arg: DateSelectArg) => onDateClick(arg.startStr, !arg.allDay)}
      selectable
      drop={(arg: DropArg) => {
        const todoId = arg.draggedEl.dataset.todoId;
        if (todoId) onExternalTodoDrop(todoId, arg.date, arg.allDay);
      }}
      eventDrop={(arg: EventDropArg) => {
        if (arg.event.extendedProps.kind === "todo" && arg.event.start) {
          onTodoMove(arg.event.extendedProps.todoId as string, arg.event.start);
        } else if (arg.event.extendedProps.kind === "event") {
          const { start, end } = toStoredEventTimes(arg.event);
          onEventChange(arg.event.id, start, end);
        }
      }}
      eventResize={(arg: EventResizeDoneArg) => {
        if (arg.event.extendedProps.kind === "todo" && arg.event.end) {
          onTodoResize(arg.event.extendedProps.todoId as string, arg.event.end);
        } else if (arg.event.extendedProps.kind === "event") {
          const { start, end } = toStoredEventTimes(arg.event);
          onEventChange(arg.event.id, start, end);
        }
      }}
      eventContent={(arg) => {
        if (arg.event.extendedProps.kind === "todo") {
          const todoId = arg.event.extendedProps.todoId as string;
          const done = arg.event.extendedProps.done as boolean;
          const allDayTodo = arg.event.extendedProps.allDayTodo as boolean;
          return (
            <div className="flex items-center gap-1 truncate px-0.5 text-xs">
              <input
                type="checkbox"
                checked={done}
                onClick={(e) => e.stopPropagation()}
                onChange={(e) => onToggleTodoDone(todoId, e.target.checked)}
              />
              <span className={done ? "truncate line-through" : "truncate"}>{arg.event.title}</span>
              <button
                type="button"
                className="ml-auto text-gray-400"
                onClick={(e) => {
                  e.stopPropagation();
                  if (allDayTodo) onClearTodoDueDate(todoId);
                  else onUnscheduleTodo(todoId);
                }}
              >
                ✕
              </button>
            </div>
          );
        }
        return (
          <div className="flex items-center gap-1 truncate px-0.5 text-xs">
            {arg.event.extendedProps.ddayLabel && <span className="font-bold">{arg.event.extendedProps.ddayLabel}</span>}
            <span className="truncate">{arg.event.title}</span>
          </div>
        );
      }}
    />
  );
}

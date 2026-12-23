import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin, { type DropArg } from "@fullcalendar/interaction";
import FullCalendar from "@fullcalendar/react";
import timeGridPlugin from "@fullcalendar/timegrid";
import type { CalendarApi, DateSelectArg, EventClickArg, EventDropArg } from "@fullcalendar/core";
import type { EventResizeDoneArg } from "@fullcalendar/interaction";
import { useEffect, useRef } from "react";
import { getEventDdayBadge, getHolidayName, isPastEvent, kstWallTimeToInstant, type EventDoc, type TodoDoc } from "@schedule-app/shared";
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

const CATEGORY_BG = {
  personal: "var(--color-category-personal)",
  work: "var(--color-category-work)",
} as const;

const TODO_FC_ID_PREFIX = "todo-";

// FullCalendar builds each day-grid cell's `date` from the browser's local
// timezone (the same way its own `dateStr` works elsewhere in this file), so
// reading it back needs the matching local getters, not a KST conversion.
function dayCellDateStr(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`; // harness-allow: R3 mirrors FullCalendar's own local day-grid date, not a KST calendar-date decision
}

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
      dayCellContent={(arg) => {
        const holidayName = getHolidayName(dayCellDateStr(arg.date));
        return (
          <div className="flex w-full flex-col items-end gap-0.5 overflow-hidden pr-0.5 pt-0.5">
            <span className={holidayName ? "text-xs font-semibold text-red-600" : "text-xs"}>{arg.dayNumberText}</span>
            {holidayName && <span className="w-full truncate text-right text-[10px] leading-none text-red-500">{holidayName}</span>}
          </div>
        );
      }}
      // Without this, FullCalendar's month view renders a timed (non-all-day)
      // event as a plain-text "list item" with just a small color dot instead
      // of a filled block — so a timed event's category color (CAL-06)
      // effectively disappeared in month view, even though week/day view
      // (which only ever uses block display) showed it correctly.
      eventDisplay="block"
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
        } else if (arg.event.extendedProps.kind === "event" && arg.event.start) {
          // Dragging an all-day event can momentarily cross into/out of the
          // time grid's all-day row, and FullCalendar can report `end: null`
          // for that transient state. Never trust it for a move: preserve
          // the event's own stored duration and just re-anchor it at the
          // new start, so a drag can only ever change *when*, never corrupt
          // the span.
          const original = events.find((e) => e.id === arg.event.id);
          if (original) {
            const durationMs = original.end.getTime() - original.start.getTime();
            onEventChange(arg.event.id, arg.event.start, new Date(arg.event.start.getTime() + durationMs));
          }
        }
      }}
      eventResize={(arg: EventResizeDoneArg) => {
        if (arg.event.extendedProps.kind === "todo" && arg.event.end) {
          onTodoResize(arg.event.extendedProps.todoId as string, arg.event.end);
        } else if (arg.event.extendedProps.kind === "event" && arg.event.start && arg.event.end) {
          const original = events.find((e) => e.id === arg.event.id);
          if (original) {
            // Stored `end` is inclusive (the last day) for all-day events;
            // FullCalendar's is exclusive, one day later. Use the event's
            // own `allDay`, not FullCalendar's — see the eventDrop comment.
            const end = original.allDay ? new Date(arg.event.end.getTime() - 24 * 60 * 60 * 1000) : arg.event.end;
            onEventChange(arg.event.id, arg.event.start, end);
          }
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

import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin from "@fullcalendar/interaction";
import FullCalendar from "@fullcalendar/react";
import timeGridPlugin from "@fullcalendar/timegrid";
import type { CalendarApi, DateSelectArg, EventClickArg } from "@fullcalendar/core";
import { useEffect, useRef } from "react";
import { getEventDdayBadge, isPastEvent, todayKST, type EventDoc } from "@schedule-app/shared";
import { matchesCategoryFilter, useCategoryFilter } from "../../context/CategoryFilterContext";

export type CalendarViewMode = "dayGridMonth" | "timeGridWeek" | "timeGridDay";

interface CalendarViewProps {
  events: EventDoc[];
  view: CalendarViewMode;
  onApiReady: (api: CalendarApi) => void;
  onTitleChange: (title: string) => void;
  onDateClick: (dateStr: string, hasTime: boolean) => void;
  onEventClick: (eventId: string) => void;
}

const CATEGORY_BG = {
  personal: "var(--color-category-personal)",
  work: "var(--color-category-work)",
} as const;

export function CalendarView({ events, view, onApiReady, onTitleChange, onDateClick, onEventClick }: CalendarViewProps) {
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

  const today = todayKST();
  const fcEvents = events
    .filter((e) => matchesCategoryFilter(filter, e.category))
    .map((e) => {
      const badge = getEventDdayBadge(e, today);
      const past = isPastEvent(e, today);
      return {
        id: e.id,
        title: e.title,
        start: e.start,
        end: e.allDay ? new Date(e.start.getTime() + 24 * 60 * 60 * 1000) : e.end,
        allDay: e.allDay,
        backgroundColor: CATEGORY_BG[e.category],
        borderColor: badge && (badge.stage === "dday" || badge.stage === "d1") ? "#dc2626" : CATEGORY_BG[e.category],
        classNames: past ? ["opacity-60"] : [],
        extendedProps: { ddayLabel: badge?.label },
      };
    });

  return (
    <FullCalendar
      ref={calendarRef}
      plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
      initialView={view}
      headerToolbar={false}
      height="100%"
      events={fcEvents}
      datesSet={(arg) => onTitleChange(arg.view.title)}
      dateClick={(arg) => onDateClick(arg.dateStr, !arg.allDay)}
      eventClick={(arg: EventClickArg) => onEventClick(arg.event.id)}
      select={(arg: DateSelectArg) => onDateClick(arg.startStr, !arg.allDay)}
      selectable
      eventContent={(arg) => (
        <div className="flex items-center gap-1 truncate px-0.5 text-xs">
          {arg.event.extendedProps.ddayLabel && (
            <span className="font-bold">{arg.event.extendedProps.ddayLabel}</span>
          )}
          <span className="truncate">{arg.event.title}</span>
        </div>
      )}
    />
  );
}

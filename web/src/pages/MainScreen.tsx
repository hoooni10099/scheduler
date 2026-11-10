import { useState } from "react";
import type { CalendarApi } from "@fullcalendar/core";
import type { EventDoc } from "@schedule-app/shared";
import { TopBar } from "../components/layout/TopBar";
import { Sidebar } from "../components/layout/Sidebar";
import { CalendarView, type CalendarViewMode } from "../components/calendar/CalendarView";
import { EventModal } from "../components/event/EventModal";
import { EventPopover } from "../components/event/EventPopover";
import { useEvents } from "../hooks/useEvents";
import { useTodos } from "../hooks/useTodos";

type ModalState =
  | { type: "create"; dateStr?: string }
  | { type: "edit"; event: EventDoc }
  | { type: "view"; event: EventDoc }
  | null;

export function MainScreen() {
  const { events } = useEvents();
  const { todos } = useTodos();

  const [calendarApi, setCalendarApi] = useState<CalendarApi | null>(null);
  const [view, setView] = useState<CalendarViewMode>("dayGridMonth");
  const [title, setTitle] = useState("");
  const [modal, setModal] = useState<ModalState>(null);

  function handleViewChange(nextView: CalendarViewMode) {
    setView(nextView);
    calendarApi?.changeView(nextView);
  }

  function handleSelectDate(dateStr: string) {
    calendarApi?.gotoDate(dateStr);
  }

  function linkedPrepTodosFor(eventId: string) {
    return todos.filter((t) => t.linkedEventId === eventId);
  }

  return (
    <div className="flex h-full flex-col">
      <TopBar
        title={title}
        view={view}
        onToday={() => calendarApi?.today()}
        onPrev={() => calendarApi?.prev()}
        onNext={() => calendarApi?.next()}
        onViewChange={handleViewChange}
      />
      <div className="flex min-h-0 flex-1">
        <Sidebar
          events={events}
          todos={todos}
          onCreateClick={() => setModal({ type: "create" })}
          onSelectDate={handleSelectDate}
          onSelectEvent={(eventId) => {
            const event = events.find((e) => e.id === eventId);
            if (event) setModal({ type: "view", event });
          }}
        />
        <main className="min-w-0 flex-1 p-3">
          <CalendarView
            events={events}
            view={view}
            onApiReady={setCalendarApi}
            onTitleChange={setTitle}
            onDateClick={(dateStr) => setModal({ type: "create", dateStr })}
            onEventClick={(eventId) => {
              const event = events.find((e) => e.id === eventId);
              if (event) setModal({ type: "view", event });
            }}
          />
        </main>
      </div>

      {modal?.type === "create" && (
        <EventModal initialDateStr={modal.dateStr} onClose={() => setModal(null)} />
      )}
      {modal?.type === "edit" && (
        <EventModal
          event={modal.event}
          linkedPrepTodos={linkedPrepTodosFor(modal.event.id)}
          onClose={() => setModal(null)}
        />
      )}
      {modal?.type === "view" && (
        <EventPopover
          event={modal.event}
          linkedPrepTodos={linkedPrepTodosFor(modal.event.id)}
          onClose={() => setModal(null)}
          onEdit={() => setModal({ type: "edit", event: modal.event })}
        />
      )}
    </div>
  );
}

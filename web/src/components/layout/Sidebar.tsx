import type { EventDoc, TodoDoc } from "@schedule-app/shared";
import { MiniCalendar } from "./MiniCalendar";
import { UpcomingList } from "./UpcomingList";

interface SidebarProps {
  events: EventDoc[];
  todos: TodoDoc[];
  onCreateClick: () => void;
  onSelectDate: (dateStr: string) => void;
  onSelectEvent: (eventId: string) => void;
}

export function Sidebar({ events, todos, onCreateClick, onSelectDate, onSelectEvent }: SidebarProps) {
  return (
    <aside className="flex w-60 flex-none flex-col gap-4 overflow-y-auto border-r border-gray-200 p-3">
      <button
        type="button"
        onClick={onCreateClick}
        className="rounded-md bg-gray-900 px-3 py-2 text-sm font-medium text-white hover:bg-gray-800"
      >
        + 만들기
      </button>

      <MiniCalendar onSelectDate={onSelectDate} />

      <UpcomingList events={events} todos={todos} onSelectEvent={onSelectEvent} />
    </aside>
  );
}

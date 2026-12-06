import { diffInDays, eventDateKST, getEventDdayBadge, type EventDoc, type TodoDoc } from "@schedule-app/shared";
import { matchesCategoryFilter, useCategoryFilter } from "../../context/useCategoryFilter";
import { useToday } from "../../context/useToday";
import { DdayBadge } from "../common/DdayBadge";

interface UpcomingListProps {
  events: EventDoc[];
  todos: TodoDoc[];
  onSelectEvent: (eventId: string) => void;
}

/** DDAY-03/04, PREP-05: 3일 이내(또는 D-day 추적 켠) 일정 + 준비 진행률. */
export function UpcomingList({ events, todos, onSelectEvent }: UpcomingListProps) {
  const { filter } = useCategoryFilter();
  const today = useToday();

  const items = events
    .filter((e) => matchesCategoryFilter(filter, e.category))
    .map((e) => ({ event: e, badge: getEventDdayBadge(e, today) }))
    .filter((item): item is { event: EventDoc; badge: NonNullable<ReturnType<typeof getEventDdayBadge>> } => item.badge != null)
    .sort((a, b) => diffInDays(today, eventDateKST(a.event)) - diffInDays(today, eventDateKST(b.event)));

  return (
    <div>
      <h2 className="mb-2 text-xs font-semibold text-gray-500">다가오는 일정 (3일 이내)</h2>
      {items.length === 0 ? (
        <p className="text-xs text-gray-400">다가오는 일정이 없어요.</p>
      ) : (
        <ul className="space-y-1.5">
          {items.map(({ event, badge }) => {
            const linked = todos.filter((t) => t.linkedEventId === event.id);
            return (
              <li key={event.id}>
                <button
                  type="button"
                  onClick={() => onSelectEvent(event.id)}
                  className="flex w-full items-center gap-2 rounded px-1.5 py-1 text-left text-sm hover:bg-gray-50"
                >
                  <DdayBadge badge={badge} />
                  <span className="flex-1 truncate text-gray-800">{event.title}</span>
                  {linked.length > 0 && (
                    <span className="text-xs text-gray-400">
                      준비 {linked.filter((t) => t.done).length}/{linked.length}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

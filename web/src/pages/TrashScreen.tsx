import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { diffInDays, isTrashExpired, toKSTDateString, todayKST, weekdayOf, TRASH_RETENTION_DAYS, type EventDoc } from "@schedule-app/shared";
import { useEvents } from "../hooks/useEvents";

const WEEKDAY_LABELS = ["일", "월", "화", "수", "목", "금", "토"];

function formatDateLabel(dateStr: string): string {
  return `${Number(dateStr.slice(5, 7))}/${Number(dateStr.slice(8, 10))}(${WEEKDAY_LABELS[weekdayOf(dateStr)]})`;
}

function daysAgo(deletedAt: Date): number {
  return diffInDays(toKSTDateString(deletedAt), todayKST());
}

/** PRD 추가 기능: 삭제한 일정을 바로 영구 삭제하지 않고 30일간 복구할 수 있게 보관한다. */
export function TrashScreen() {
  const { trashedEvents, restoreTrashedEvent, purgeTrashedEvent } = useEvents();

  // Lazily purges anything past the retention window as soon as this screen is opened.
  useEffect(() => {
    const today = todayKST();
    for (const event of trashedEvents) {
      if (event.deletedAt && isTrashExpired(event.deletedAt, today)) void purgeTrashedEvent(event.id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trashedEvents.map((e) => e.id).join(",")]);

  const sorted = [...trashedEvents].sort((a, b) => (b.deletedAt?.getTime() ?? 0) - (a.deletedAt?.getTime() ?? 0));

  return (
    <div className="mx-auto max-w-lg p-6">
      <div className="mb-4 flex items-center gap-3">
        <Link to="/" className="text-sm text-gray-400 hover:text-gray-600">
          ← 메인으로
        </Link>
        <h1 className="text-lg font-semibold text-gray-900">휴지통</h1>
      </div>

      <p className="mb-4 text-xs text-gray-400">
        삭제한 일정은 {TRASH_RETENTION_DAYS}일 동안 보관돼요. 그 후엔 자동으로 영구 삭제됩니다.
      </p>

      {sorted.length === 0 ? (
        <p className="text-sm text-gray-400">휴지통이 비어있어요.</p>
      ) : (
        <ul className="divide-y divide-gray-100 rounded border border-gray-200">
          {sorted.map((event) => (
            <TrashRow
              key={event.id}
              event={event}
              onRestore={() => void restoreTrashedEvent(event.id)}
              onPurge={() => void purgeTrashedEvent(event.id)}
            />
          ))}
        </ul>
      )}
    </div>
  );
}

function TrashRow({ event, onRestore, onPurge }: { event: EventDoc; onRestore: () => void; onPurge: () => void }) {
  const [confirmingPurge, setConfirmingPurge] = useState(false);
  const remaining = event.deletedAt ? Math.max(0, TRASH_RETENTION_DAYS - daysAgo(event.deletedAt)) : TRASH_RETENTION_DAYS;

  return (
    <li className="flex items-center justify-between gap-3 p-3">
      <div className="min-w-0">
        <p className="truncate text-sm text-gray-900">{event.title}</p>
        <p className="text-xs text-gray-400">
          {formatDateLabel(toKSTDateString(event.start))} · {remaining}일 후 영구 삭제
        </p>
      </div>

      {!confirmingPurge ? (
        <div className="flex flex-none gap-2">
          <button type="button" onClick={onRestore} className="rounded border border-gray-300 px-2.5 py-1 text-xs hover:bg-gray-50">
            복원
          </button>
          <button type="button" onClick={() => setConfirmingPurge(true)} className="rounded border border-gray-300 px-2.5 py-1 text-xs text-red-600">
            영구 삭제
          </button>
        </div>
      ) : (
        <div className="flex flex-none gap-2">
          <button type="button" onClick={() => setConfirmingPurge(false)} className="rounded border border-gray-300 px-2.5 py-1 text-xs">
            취소
          </button>
          <button type="button" onClick={onPurge} className="rounded bg-red-600 px-2.5 py-1 text-xs text-white">
            확인
          </button>
        </div>
      )}
    </li>
  );
}

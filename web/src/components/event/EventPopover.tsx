import { useState } from "react";
import { getEventDdayBadge, toKSTDateString, weekdayOf, type EventDoc, type TodoDoc } from "@schedule-app/shared";
import { Modal } from "../common/Modal";
import { DdayBadge } from "../common/DdayBadge";
import { useEvents } from "../../hooks/useEvents";
import { useToday } from "../../context/useToday";
import type { PrepTodoDeleteMode } from "../../data/prepSync";

const CATEGORY_LABEL = { personal: "개인", work: "업무" } as const;
const WEEKDAY_LABELS = ["일", "월", "화", "수", "목", "금", "토"];

function formatKSTTime(date: Date): string {
  return new Intl.DateTimeFormat("ko-KR", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Seoul" }).format(date);
}

function formatDateLabel(dateStr: string): string {
  return `${Number(dateStr.slice(5, 7))}/${Number(dateStr.slice(8, 10))}(${WEEKDAY_LABELS[weekdayOf(dateStr)]})`;
}

/** 1박2일처럼 여러 날에 걸친 일정도 시작~종료 날짜가 분명히 보이게 포맷한다. */
function formatEventRange(event: EventDoc): string {
  const startDate = toKSTDateString(event.start);
  const endDate = toKSTDateString(event.end);
  const multiDay = startDate !== endDate;

  if (event.allDay) {
    return multiDay ? `${formatDateLabel(startDate)} ~ ${formatDateLabel(endDate)} · 종일` : `${formatDateLabel(startDate)} · 종일`;
  }

  const startLabel = `${formatDateLabel(startDate)} ${formatKSTTime(event.start)}`;
  const endLabel = multiDay ? `${formatDateLabel(endDate)} ${formatKSTTime(event.end)}` : formatKSTTime(event.end);
  return `${startLabel} ~ ${endLabel}`;
}

interface EventPopoverProps {
  event: EventDoc;
  linkedPrepTodos: TodoDoc[];
  onClose: () => void;
  onEdit: () => void;
}

export function EventPopover({ event, linkedPrepTodos, onClose, onEdit }: EventPopoverProps) {
  const { removeEvent } = useEvents();
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const today = useToday();
  const badge = getEventDdayBadge(event, today);
  const incompletePrep = linkedPrepTodos.filter((t) => !t.done);
  const doneCount = linkedPrepTodos.length - incompletePrep.length;

  async function handleDelete(mode: PrepTodoDeleteMode) {
    await removeEvent(event.id, mode);
    onClose();
  }

  return (
    <Modal title="일정" onClose={onClose}>
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-lg font-semibold text-gray-900">{event.title}</h3>
          {badge && <DdayBadge badge={badge} />}
        </div>

        <p className="text-sm text-gray-500">
          <span className={`mr-2 rounded px-1.5 py-0.5 text-xs ${event.category === "personal" ? "bg-[var(--color-category-personal-bg)] text-[var(--color-category-personal)]" : "bg-[var(--color-category-work-bg)] text-[var(--color-category-work)]"}`}>
            {CATEGORY_LABEL[event.category]}
          </span>
          {event.recurrenceId && <span className="mr-2 text-xs text-gray-400">↻ 반복 일정</span>}
          {formatEventRange(event)}
        </p>

        {event.memo && <p className="whitespace-pre-wrap text-sm text-gray-700">{event.memo}</p>}

        {linkedPrepTodos.length > 0 && (
          <p className="text-sm text-gray-500">
            준비 {doneCount}/{linkedPrepTodos.length}
          </p>
        )}

        {!confirmingDelete ? (
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setConfirmingDelete(true)} className="rounded border border-gray-300 px-3 py-1.5 text-sm text-red-600">
              삭제
            </button>
            <button type="button" onClick={onEdit} className="rounded bg-gray-900 px-3 py-1.5 text-sm text-white">
              수정
            </button>
          </div>
        ) : incompletePrep.length > 0 ? (
          <div className="rounded border border-gray-200 p-3 text-sm">
            <p className="mb-2 text-gray-700">
              이 일정에 연결된 미완료 준비 할 일이 {incompletePrep.length}개 있어요. 어떻게 할까요? (일정은 휴지통으로 이동돼요)
            </p>
            <div className="flex flex-wrap justify-end gap-2">
              <button type="button" onClick={() => setConfirmingDelete(false)} className="rounded border border-gray-300 px-3 py-1.5">
                취소
              </button>
              <button type="button" onClick={() => void handleDelete("detach")} className="rounded border border-gray-300 px-3 py-1.5">
                일반 할 일로 남기기
              </button>
              <button type="button" onClick={() => void handleDelete("cascade")} className="rounded bg-red-600 px-3 py-1.5 text-white">
                함께 삭제
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-end gap-2 pt-2">
            <span className="mr-auto text-xs text-gray-400">휴지통으로 이동돼요</span>
            <button type="button" onClick={() => setConfirmingDelete(false)} className="rounded border border-gray-300 px-3 py-1.5 text-sm">
              취소
            </button>
            <button type="button" onClick={() => void handleDelete("cascade")} className="rounded bg-red-600 px-3 py-1.5 text-sm text-white">
              삭제 확인
            </button>
          </div>
        )}
      </div>
    </Modal>
  );
}

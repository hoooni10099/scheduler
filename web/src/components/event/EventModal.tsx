import { useState } from "react";
import {
  addDaysToDateString,
  computePrepDueDate,
  kstWallTimeToInstant,
  toKSTDateString,
  todayKST,
  type Category,
  type EventDoc,
  type RecurrenceFreq,
  type TodoDoc,
} from "@schedule-app/shared";
import { Modal } from "../common/Modal";
import { EventRecurrenceFields } from "./EventRecurrenceFields";
import { PrepTodoList, type DraftPrepTodo } from "./PrepTodoList";
import { useEvents } from "../../hooks/useEvents";
import { useTodos } from "../../hooks/useTodos";

interface EventModalProps {
  onClose: () => void;
  /** Present when editing an existing event; absent when creating a new one. */
  event?: EventDoc;
  /** Prep todos already linked to `event` (ignored when creating). */
  linkedPrepTodos?: TodoDoc[];
  /** Pre-filled date for a new event, from clicking a calendar cell. */
  initialDateStr?: string;
}

function formatKSTTime(date: Date): string {
  // formatInTimeZone would also work; Intl keeps this file free of an extra import.
  return new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Asia/Seoul",
  }).format(date);
}

export function EventModal({ onClose, event, linkedPrepTodos = [], initialDateStr }: EventModalProps) {
  const { addEvent, editEvent } = useEvents();
  const { addTodo, toggleDone, removeTodo } = useTodos();

  const [title, setTitle] = useState(event?.title ?? "");
  const [date, setDate] = useState(() =>
    event ? toKSTDateString(event.start) : (initialDateStr ?? todayKST()),
  );
  // Stored `end` is inclusive (the event's last day), so a single-day event's
  // end date equals its start date — matches `date`'s own initializer above.
  const [endDate, setEndDate] = useState(() =>
    event ? toKSTDateString(event.end) : (initialDateStr ?? todayKST()),
  );
  const [allDay, setAllDay] = useState(event?.allDay ?? true);
  const [startTime, setStartTime] = useState(event && !event.allDay ? formatKSTTime(event.start) : "09:00");
  const [endTime, setEndTime] = useState(event && !event.allDay ? formatKSTTime(event.end) : "10:00");
  const [category, setCategory] = useState<Category>(event?.category ?? "personal");
  const [memo, setMemo] = useState(event?.memo ?? "");
  const [trackDday, setTrackDday] = useState(event?.trackDday ?? false);
  const [saving, setSaving] = useState(false);

  // CAL-09: only offered when creating — editing an existing occurrence never touches the series.
  const [repeatFreq, setRepeatFreq] = useState<RecurrenceFreq | "none">("none");
  const [repeatUntil, setRepeatUntil] = useState(() => addDaysToDateString(initialDateStr ?? todayKST(), 90));
  const isNewRecurring = !event && repeatFreq !== "none";

  const [prepDrafts, setPrepDrafts] = useState<DraftPrepTodo[]>([]);
  const [removedExistingIds, setRemovedExistingIds] = useState<Set<string>>(new Set());

  const visibleExisting = linkedPrepTodos.filter((t) => !removedExistingIds.has(t.id));

  /** Keeps endDate and repeatUntil from landing before the (possibly just-moved) start date. */
  function handleDateChange(nextDate: string) {
    setDate(nextDate);
    if (endDate < nextDate) setEndDate(nextDate);
    if (repeatUntil < nextDate) setRepeatUntil(nextDate);
  }

  async function handleSave() {
    if (!title.trim()) return;
    const start = allDay ? kstWallTimeToInstant(date, "00:00") : kstWallTimeToInstant(date, startTime);
    const end = allDay ? kstWallTimeToInstant(endDate, "00:00") : kstWallTimeToInstant(endDate, endTime);
    // `end` is the event's last day (inclusive) for all-day events, so a
    // single-day event has end === start — that's valid, not an error.
    // Timed events need a real positive duration, so end must be strictly later.
    const invalid = allDay ? end < start : end <= start;
    if (invalid) {
      alert("종료 날짜·시간은 시작보다 나중이어야 해요.");
      return;
    }

    setSaving(true);
    try {
      let eventId: string;
      if (event) {
        // Editing an existing occurrence (or a plain event) never touches recurrence/recurrenceId.
        await editEvent(event.id, { title: title.trim(), category, allDay, start, end, memo, trackDday });
        eventId = event.id;
      } else {
        const recurrence = repeatFreq !== "none" ? { freq: repeatFreq, until: repeatUntil } : null;
        eventId = await addEvent({ title: title.trim(), category, allDay, start, end, memo, trackDday, recurrence, recurrenceId: null, deletedAt: null });
      }

      for (const id of removedExistingIds) {
        await removeTodo(id);
      }
      // isNewRecurring hides the prep-todo section entirely, so any drafts left over from
      // before the user picked a repeat frequency must not be saved — they'd otherwise attach
      // invisibly to just the first occurrence, contradicting the "can't add" message shown.
      if (!isNewRecurring) {
        for (const draft of prepDrafts) {
          await addTodo({
            title: draft.title,
            category,
            dueDate: computePrepDueDate(date, draft.offsetDays),
            done: false,
            priority: "normal",
            order: 0,
            memo: "",
            scheduledStart: null,
            scheduledEnd: null,
            linkedEventId: eventId,
            offsetDays: draft.offsetDays,
            goalId: null,
          });
        }
      }
      onClose();
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      title={event ? "일정 수정" : "일정 추가"}
      onClose={onClose}
      footer={
        <>
          <button type="button" onClick={onClose} className="rounded border border-gray-300 px-3 py-1.5 text-sm">
            취소
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => void handleSave()}
            className="rounded bg-gray-900 px-3 py-1.5 text-sm text-white disabled:opacity-50"
          >
            저장
          </button>
        </>
      }
    >
      <div className="space-y-3">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="제목"
          className="w-full rounded border border-gray-300 px-2 py-1.5 text-sm"
          autoFocus
        />

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="date"
            value={date}
            onChange={(e) => handleDateChange(e.target.value)}
            className="rounded border border-gray-300 px-2 py-1.5 text-sm"
          />
          <span className="text-gray-400">~</span>
          <input
            type="date"
            value={endDate}
            min={date}
            onChange={(e) => setEndDate(e.target.value)}
            className="rounded border border-gray-300 px-2 py-1.5 text-sm"
          />
          <label className="flex items-center gap-1.5 text-sm text-gray-600">
            <input type="checkbox" checked={allDay} onChange={(e) => setAllDay(e.target.checked)} />
            종일
          </label>
        </div>

        {!allDay && (
          <div className="flex items-center gap-2">
            <input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} className="rounded border border-gray-300 px-2 py-1.5 text-sm" />
            <span className="text-gray-400">~</span>
            <input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} className="rounded border border-gray-300 px-2 py-1.5 text-sm" />
          </div>
        )}

        {!event && (
          <EventRecurrenceFields startDate={date} freq={repeatFreq} until={repeatUntil} onFreqChange={setRepeatFreq} onUntilChange={setRepeatUntil} />
        )}
        {event?.recurrenceId && <p className="text-xs text-gray-400">↻ 반복 일정의 한 회차예요. 수정·삭제는 이 일정에만 적용돼요.</p>}

        <div className="flex items-center gap-4 text-sm">
          <label className="flex items-center gap-1.5">
            <input type="radio" name="category" checked={category === "personal"} onChange={() => setCategory("personal")} />
            개인
          </label>
          <label className="flex items-center gap-1.5">
            <input type="radio" name="category" checked={category === "work"} onChange={() => setCategory("work")} />
            업무
          </label>
          <label className="ml-auto flex items-center gap-1.5 text-gray-600">
            <input type="checkbox" checked={trackDday} onChange={(e) => setTrackDday(e.target.checked)} />
            D-day 추적
          </label>
        </div>

        <textarea
          value={memo}
          onChange={(e) => setMemo(e.target.value)}
          placeholder="메모"
          rows={2}
          className="w-full rounded border border-gray-300 px-2 py-1.5 text-sm"
        />

        <div className="border-t border-gray-100 pt-3">
          {isNewRecurring ? (
            <p className="text-xs text-gray-400">반복 일정에는 준비 할 일을 추가할 수 없어요.</p>
          ) : (
            <PrepTodoList
              existing={visibleExisting.map((t) => ({ id: t.id, title: t.title, offsetDays: t.offsetDays ?? 0, done: t.done }))}
              drafts={prepDrafts}
              onAddDraft={(d) => setPrepDrafts((prev) => [...prev, d])}
              onRemoveDraft={(key) => setPrepDrafts((prev) => prev.filter((d) => d.key !== key))}
              onToggleExisting={(id, done) => void toggleDone(id, done)}
              onRemoveExisting={(id) => setRemovedExistingIds((prev) => new Set(prev).add(id))}
            />
          )}
        </div>
      </div>
    </Modal>
  );
}

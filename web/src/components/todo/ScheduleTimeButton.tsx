import { useState } from "react";
import { kstWallTimeToInstant, todayKST } from "@schedule-app/shared";

interface ScheduleTimeButtonProps {
  defaultDate?: string | null;
  onSchedule: (start: Date) => void;
}

/** BLOCK-06: 모바일(및 드래그 대신 쓸 수 있는) 시간 블로킹 대안. */
export function ScheduleTimeButton({ defaultDate, onSchedule }: ScheduleTimeButtonProps) {
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState(defaultDate || todayKST());
  const [time, setTime] = useState("09:00");

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="text-xs text-gray-400 hover:text-gray-600">
        시간 정하기
      </button>
    );
  }

  return (
    <span className="flex items-center gap-1 text-xs">
      <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="rounded border border-gray-300 px-1 py-0.5" />
      <input type="time" value={time} onChange={(e) => setTime(e.target.value)} className="rounded border border-gray-300 px-1 py-0.5" />
      <button
        type="button"
        onClick={() => {
          onSchedule(kstWallTimeToInstant(date, time));
          setOpen(false);
        }}
        className="rounded bg-gray-900 px-1.5 py-0.5 text-white"
      >
        확인
      </button>
      <button type="button" onClick={() => setOpen(false)} className="text-gray-400">
        취소
      </button>
    </span>
  );
}

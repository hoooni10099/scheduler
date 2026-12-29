import { useState } from "react";
import type { Category, RepeatRule } from "@schedule-app/shared";
import { useRoutines } from "../../hooks/useRoutines";

const WEEKDAY_LABELS = ["일", "월", "화", "수", "목", "금", "토"];
const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6];

/** ROUT-01: 루틴 생성 — 제목, 분류, 반복 방식(요일 지정 / 주 N회). */
export function RoutineForm({ onDone }: { onDone?: () => void }) {
  const { addRoutine } = useRoutines();
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<Category>("personal");
  const [repeatType, setRepeatType] = useState<RepeatRule["type"]>("weekdays");
  const [days, setDays] = useState<number[]>(ALL_DAYS);
  const [times, setTimes] = useState(3);

  function toggleDay(day: number) {
    setDays((prev) => (prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day].sort()));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    const repeat: RepeatRule = repeatType === "weekdays" ? { type: "weekdays", days } : { type: "timesPerWeek", times };
    await addRoutine({ title: trimmed, category, repeat, active: true, goalId: null });
    setTitle("");
    onDone?.();
  }

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="space-y-2 rounded border border-gray-200 p-3 text-sm">
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="루틴 이름"
        className="w-full rounded border border-gray-300 px-2 py-1.5"
      />

      <div className="flex items-center gap-4">
        <label className="flex items-center gap-1">
          <input type="radio" checked={category === "personal"} onChange={() => setCategory("personal")} />
          개인
        </label>
        <label className="flex items-center gap-1">
          <input type="radio" checked={category === "work"} onChange={() => setCategory("work")} />
          업무
        </label>
      </div>

      <div className="flex items-center gap-4">
        <label className="flex items-center gap-1">
          <input type="radio" checked={repeatType === "weekdays"} onChange={() => setRepeatType("weekdays")} />
          요일 지정
        </label>
        <label className="flex items-center gap-1">
          <input type="radio" checked={repeatType === "timesPerWeek"} onChange={() => setRepeatType("timesPerWeek")} />
          주 N회
        </label>
      </div>

      {repeatType === "weekdays" ? (
        <div className="flex gap-1">
          {WEEKDAY_LABELS.map((label, day) => (
            <button
              key={day}
              type="button"
              onClick={() => toggleDay(day)}
              className={`h-7 w-7 rounded-full text-xs ${days.includes(day) ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-500"}`}
            >
              {label}
            </button>
          ))}
        </div>
      ) : (
        <label className="flex items-center gap-2">
          주
          <input
            type="number"
            min={1}
            max={7}
            value={times}
            onChange={(e) => setTimes(Number(e.target.value))}
            className="w-14 rounded border border-gray-300 px-2 py-1"
          />
          회
        </label>
      )}

      <button type="submit" className="rounded bg-gray-900 px-3 py-1.5 text-white">
        추가
      </button>
    </form>
  );
}

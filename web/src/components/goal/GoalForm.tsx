import { useState } from "react";
import { periodKeyOf, type Category, type GoalPeriod } from "@schedule-app/shared";
import { useCategoryFilter } from "../../context/useCategoryFilter";
import { useGoals } from "../../hooks/useGoals";
import { GOAL_PERIOD_LABEL } from "./goalLabels";

interface GoalFormProps {
  parentGoalId: string | null;
  defaultPeriod: GoalPeriod;
  onDone: () => void;
}

/** GOAL-01: creates a goal, anchored to any date within its intended period (year/month/week/day all derive their key from the same date picker). */
export function GoalForm({ parentGoalId, defaultPeriod, onDone }: GoalFormProps) {
  const { addGoal, today } = useGoals();
  const { filter } = useCategoryFilter();
  const [title, setTitle] = useState("");
  const [period, setPeriod] = useState<GoalPeriod>(defaultPeriod);
  const [anchorDate, setAnchorDate] = useState(today);
  const [category, setCategory] = useState<Category>(filter === "work" ? "work" : "personal");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    await addGoal({
      title: trimmed,
      period,
      periodKey: periodKeyOf(period, anchorDate),
      category,
      parentGoalId,
      memo: "",
      status: "active",
      manualProgress: 0,
    });
    onDone();
  }

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="space-y-2 rounded border border-gray-200 p-3 text-sm">
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="목표 제목"
        autoFocus
        className="w-full rounded border border-gray-300 px-2 py-1.5"
      />
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <select value={period} onChange={(e) => setPeriod(e.target.value as GoalPeriod)} className="rounded border border-gray-300 px-1.5 py-1">
          {(Object.keys(GOAL_PERIOD_LABEL) as GoalPeriod[]).map((p) => (
            <option key={p} value={p}>
              {GOAL_PERIOD_LABEL[p]}
            </option>
          ))}
        </select>
        <input
          type="date"
          value={anchorDate}
          onChange={(e) => setAnchorDate(e.target.value)}
          className="rounded border border-gray-300 px-1.5 py-1"
        />
        <label className="flex items-center gap-1">
          <input type="radio" name="goal-category" checked={category === "personal"} onChange={() => setCategory("personal")} />
          개인
        </label>
        <label className="flex items-center gap-1">
          <input type="radio" name="goal-category" checked={category === "work"} onChange={() => setCategory("work")} />
          업무
        </label>
        <button type="submit" className="ml-auto rounded bg-gray-900 px-2 py-1 text-white">
          추가
        </button>
      </div>
    </form>
  );
}

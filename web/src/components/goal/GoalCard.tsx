import type { GoalDoc } from "@schedule-app/shared";
import { GOAL_CATEGORY_LABEL, GOAL_PERIOD_LABEL } from "./goalLabels";

interface GoalCardProps {
  goal: GoalDoc;
  progress: number;
  onClick: () => void;
}

/** GOAL-01: a goal summary card, clickable to drill into its detail/children. */
export function GoalCard({ goal, progress, onClick }: GoalCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full rounded border border-gray-200 p-3 text-left hover:bg-gray-50"
    >
      <div className="mb-1.5 flex items-center gap-2">
        <span className="rounded bg-gray-100 px-1.5 py-0.5 text-xs text-gray-500">{GOAL_PERIOD_LABEL[goal.period]}</span>
        <span className="rounded bg-gray-100 px-1.5 py-0.5 text-xs text-gray-500">{GOAL_CATEGORY_LABEL[goal.category]}</span>
        <span className="font-medium text-gray-900">{goal.title}</span>
        {goal.status !== "active" && (
          <span className="rounded bg-gray-100 px-1.5 py-0.5 text-xs text-gray-400">
            {goal.status === "completed" ? "완료" : "보관"}
          </span>
        )}
        <span className="ml-auto text-xs text-gray-400">{goal.periodKey}</span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
        <div className="h-full rounded-full bg-emerald-500" style={{ width: `${progress}%` }} />
      </div>
      <span className="mt-1 block text-right text-xs text-gray-400">{progress}%</span>
    </button>
  );
}

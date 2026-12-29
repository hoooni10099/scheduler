import { useState } from "react";
import type { GoalDoc, GoalStatus } from "@schedule-app/shared";
import { useGoals } from "../../hooks/useGoals";
import { GoalLinkedItems } from "./GoalLinkedItems";
import { GOAL_CATEGORY_LABEL, GOAL_PERIOD_LABEL } from "./goalLabels";

const STATUS_LABEL: Record<GoalStatus, string> = { active: "진행 중", completed: "완료", archived: "보관" };

interface GoalDetailProps {
  goal: GoalDoc;
  progress: number;
  onDeleted: () => void;
}

/** GOAL-01: a goal's own editable fields (status, memo, manual progress), plus its linked todos/routines. */
export function GoalDetail({ goal, progress, onDeleted }: GoalDetailProps) {
  const { editGoal, removeGoal, todosFor, routinesFor, childrenOf } = useGoals();
  const [memo, setMemo] = useState(goal.memo);
  const [manualProgress, setManualProgress] = useState(goal.manualProgress);

  const hasAutoProgress = todosFor(goal.id).length > 0 || routinesFor(goal.id).length > 0 || childrenOf(goal.id).length > 0;

  async function handleDelete() {
    if (!window.confirm(`"${goal.title}" 목표를 삭제할까요? 연결된 할 일·루틴·하위 목표는 그대로 남고 연결만 풀려요.`)) return;
    await removeGoal(goal.id);
    onDeleted();
  }

  return (
    <div className="mb-4 rounded border border-gray-200 p-4">
      <div className="mb-2 flex items-center gap-2">
        <span className="rounded bg-gray-100 px-1.5 py-0.5 text-xs text-gray-500">{GOAL_PERIOD_LABEL[goal.period]}</span>
        <span className="rounded bg-gray-100 px-1.5 py-0.5 text-xs text-gray-500">{GOAL_CATEGORY_LABEL[goal.category]}</span>
        <span className="text-xs text-gray-400">{goal.periodKey}</span>
        <h2 className="text-lg font-semibold text-gray-900">{goal.title}</h2>
        <button type="button" onClick={() => void handleDelete()} className="ml-auto text-xs text-gray-400 hover:text-red-500">
          삭제
        </button>
      </div>

      <div className="mb-3 flex items-center gap-3">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-gray-100">
          <div className="h-full rounded-full bg-emerald-500" style={{ width: `${progress}%` }} />
        </div>
        <span className="text-sm text-gray-500">{progress}%</span>
        <select
          value={goal.status}
          onChange={(e) => void editGoal(goal.id, { status: e.target.value as GoalStatus })}
          className="rounded border border-gray-300 px-1.5 py-1 text-xs"
        >
          {(Object.keys(STATUS_LABEL) as GoalStatus[]).map((s) => (
            <option key={s} value={s}>
              {STATUS_LABEL[s]}
            </option>
          ))}
        </select>
      </div>

      {!hasAutoProgress && (
        <label className="mb-3 flex items-center gap-2 text-xs text-gray-500">
          진행률 직접 입력
          <input
            type="range"
            min={0}
            max={100}
            value={manualProgress}
            onChange={(e) => setManualProgress(Number(e.target.value))}
            onMouseUp={() => void editGoal(goal.id, { manualProgress })}
            onTouchEnd={() => void editGoal(goal.id, { manualProgress })}
            className="flex-1"
          />
        </label>
      )}

      <textarea
        value={memo}
        onChange={(e) => setMemo(e.target.value)}
        onBlur={() => {
          if (memo !== goal.memo) void editGoal(goal.id, { memo });
        }}
        placeholder="메모"
        rows={2}
        className="mb-3 w-full rounded border border-gray-300 px-2 py-1.5 text-sm"
      />

      <GoalLinkedItems goalId={goal.id} category={goal.category} />
    </div>
  );
}

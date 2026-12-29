import { useState } from "react";
import { Link } from "react-router-dom";
import type { GoalDoc, GoalPeriod } from "@schedule-app/shared";
import { useGoals } from "../hooks/useGoals";
import { GoalCard } from "../components/goal/GoalCard";
import { GoalDetail } from "../components/goal/GoalDetail";
import { GoalForm } from "../components/goal/GoalForm";

const NEXT_PERIOD: Record<GoalPeriod, GoalPeriod> = { year: "month", month: "week", week: "day", day: "day" };

/** GOAL-01: root goals -> drill into a goal's children, breadcrumb style. */
export function GoalsScreen() {
  const { goals, progressOf, childrenOf } = useGoals();
  const [path, setPath] = useState<string[]>([]);
  const [showForm, setShowForm] = useState(false);

  const currentGoal: GoalDoc | null = path.length > 0 ? (goals.find((g) => g.id === path[path.length - 1]) ?? null) : null;
  const trail = path
    .map((id) => goals.find((g) => g.id === id))
    .filter((g): g is GoalDoc => g != null);
  const children = childrenOf(currentGoal?.id ?? null);
  const defaultPeriod = currentGoal ? NEXT_PERIOD[currentGoal.period] : "year";

  function openGoal(goalId: string) {
    setPath((prev) => [...prev, goalId]);
    setShowForm(false);
  }

  function goToDepth(depth: number) {
    setPath((prev) => prev.slice(0, depth));
    setShowForm(false);
  }

  return (
    <div className="mx-auto max-w-2xl p-6">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Link to="/" className="text-sm text-gray-400 hover:text-gray-600">
          ← 메인으로
        </Link>
        <nav className="flex flex-wrap items-center gap-1 text-sm">
          <button type="button" onClick={() => goToDepth(0)} className={path.length === 0 ? "font-semibold text-gray-900" : "text-gray-400 hover:text-gray-600"}>
            목표
          </button>
          {trail.map((g, i) => (
            <span key={g.id} className="flex items-center gap-1">
              <span className="text-gray-300">/</span>
              <button
                type="button"
                onClick={() => goToDepth(i + 1)}
                className={i === trail.length - 1 ? "font-semibold text-gray-900" : "text-gray-400 hover:text-gray-600"}
              >
                {g.title}
              </button>
            </span>
          ))}
        </nav>
        <button type="button" onClick={() => setShowForm((v) => !v)} className="ml-auto rounded bg-gray-900 px-3 py-1.5 text-sm text-white">
          {showForm ? "닫기" : "+ 목표 추가"}
        </button>
      </div>

      {currentGoal && <GoalDetail key={currentGoal.id} goal={currentGoal} progress={progressOf(currentGoal.id)} onDeleted={() => goToDepth(path.length - 1)} />}

      {showForm && (
        <div className="mb-4">
          <GoalForm parentGoalId={currentGoal?.id ?? null} defaultPeriod={defaultPeriod} onDone={() => setShowForm(false)} />
        </div>
      )}

      <h2 className="mb-2 text-xs font-medium text-gray-500">{currentGoal ? "하위 목표" : "전체 목표"}</h2>
      {children.length === 0 ? (
        <p className="text-sm text-gray-400">아직 목표가 없어요.</p>
      ) : (
        <ul className="space-y-2">
          {children.map((goal) => (
            <li key={goal.id}>
              <GoalCard goal={goal} progress={progressOf(goal.id)} onClick={() => openGoal(goal.id)} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

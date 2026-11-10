import { useState } from "react";
import { Link } from "react-router-dom";
import { RoutineForm } from "../components/routine/RoutineForm";
import { RoutineHeatmap } from "../components/routine/RoutineHeatmap";
import { useRoutines } from "../hooks/useRoutines";

const CATEGORY_LABEL = { personal: "개인", work: "업무" } as const;

function describeRepeat(routine: ReturnType<typeof useRoutines>["routines"][number]): string {
  if (routine.repeat.type === "timesPerWeek") return `주 ${routine.repeat.times}회`;
  const labels = ["일", "월", "화", "수", "목", "금", "토"];
  if (routine.repeat.days.length === 7) return "매일";
  return routine.repeat.days.map((d) => labels[d]).join(", ");
}

export function RoutineManagerScreen() {
  const { routines, doneDatesFor, streakFor, removeRoutine } = useRoutines();
  const [showForm, setShowForm] = useState(false);

  return (
    <div className="mx-auto max-w-2xl p-6">
      <div className="mb-4 flex items-center gap-3">
        <Link to="/" className="text-sm text-gray-400 hover:text-gray-600">
          ← 메인으로
        </Link>
        <h1 className="text-lg font-semibold text-gray-900">루틴 관리</h1>
        <button type="button" onClick={() => setShowForm((v) => !v)} className="ml-auto rounded bg-gray-900 px-3 py-1.5 text-sm text-white">
          {showForm ? "닫기" : "+ 루틴 추가"}
        </button>
      </div>

      {showForm && (
        <div className="mb-4">
          <RoutineForm onDone={() => setShowForm(false)} />
        </div>
      )}

      {routines.length === 0 ? (
        <p className="text-sm text-gray-400">아직 루틴이 없어요.</p>
      ) : (
        <ul className="space-y-3">
          {routines.map((routine) => (
            <li key={routine.id} className="rounded border border-gray-200 p-3">
              <div className="mb-2 flex items-center gap-2">
                <span className="text-xs rounded bg-gray-100 px-1.5 py-0.5 text-gray-500">{CATEGORY_LABEL[routine.category]}</span>
                <span className="font-medium text-gray-900">{routine.title}</span>
                <span className="text-xs text-gray-400">{describeRepeat(routine)}</span>
                <button type="button" onClick={() => void removeRoutine(routine.id)} className="ml-auto text-xs text-gray-400 hover:text-red-500">
                  삭제
                </button>
              </div>
              <div className="mb-2 flex items-center gap-4 text-xs text-gray-500">
                <span>현재 {streakFor(routine)}{routine.repeat.type === "weekdays" ? "일" : "주"}</span>
                <span>최고 {routine.bestStreak}{routine.repeat.type === "weekdays" ? "일" : "주"}</span>
              </div>
              <RoutineHeatmap doneDates={doneDatesFor(routine.id)} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

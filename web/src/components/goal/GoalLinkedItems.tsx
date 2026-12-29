import { useState } from "react";
import type { Category } from "@schedule-app/shared";
import { useTodos } from "../../hooks/useTodos";
import { useRoutines } from "../../hooks/useRoutines";
import { useGoals } from "../../hooks/useGoals";

interface GoalLinkedItemsProps {
  goalId: string;
  category: Category;
}

/** GOAL-01: manage which existing todos/routines count toward this goal. */
export function GoalLinkedItems({ goalId, category }: GoalLinkedItemsProps) {
  const { todosFor, routinesFor, linkTodo, linkRoutine } = useGoals();
  const { todos, addTodo, toggleDone } = useTodos();
  const { routines, streakFor } = useRoutines();
  const [newTodoTitle, setNewTodoTitle] = useState("");

  const linkedTodos = todosFor(goalId);
  const linkedRoutines = routinesFor(goalId);
  const unlinkedTodos = todos.filter((t) => t.goalId == null);
  const unlinkedRoutines = routines.filter((r) => r.goalId == null);

  async function handleAddTodo(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = newTodoTitle.trim();
    if (!trimmed) return;
    await addTodo({
      title: trimmed,
      category,
      dueDate: null,
      done: false,
      priority: "normal",
      order: Date.now(),
      memo: "",
      scheduledStart: null,
      scheduledEnd: null,
      linkedEventId: null,
      offsetDays: null,
      goalId,
    });
    setNewTodoTitle("");
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <section>
        <h3 className="mb-1.5 text-xs font-medium text-gray-500">연결된 할 일</h3>
        {linkedTodos.length === 0 ? (
          <p className="text-xs text-gray-400">연결된 할 일이 없어요.</p>
        ) : (
          <ul className="mb-2 space-y-1">
            {linkedTodos.map((todo) => (
              <li key={todo.id} className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={todo.done} onChange={(e) => void toggleDone(todo.id, e.target.checked)} />
                <span className={todo.done ? "flex-1 text-gray-400 line-through" : "flex-1 text-gray-900"}>{todo.title}</span>
                <button type="button" onClick={() => void linkTodo(todo.id, null)} className="text-xs text-gray-400 hover:text-red-500">
                  연결 해제
                </button>
              </li>
            ))}
          </ul>
        )}
        <form onSubmit={(e) => void handleAddTodo(e)} className="mb-1.5 flex gap-1">
          <input
            type="text"
            value={newTodoTitle}
            onChange={(e) => setNewTodoTitle(e.target.value)}
            placeholder="새 할 일 추가"
            className="flex-1 rounded border border-gray-300 px-1.5 py-1 text-xs"
          />
          <button type="submit" className="rounded bg-gray-900 px-2 py-1 text-xs text-white">
            추가
          </button>
        </form>
        {unlinkedTodos.length > 0 && (
          <select
            value=""
            onChange={(e) => {
              if (e.target.value) void linkTodo(e.target.value, goalId);
            }}
            className="w-full rounded border border-gray-300 px-1.5 py-1 text-xs"
          >
            <option value="">+ 기존 할 일 연결</option>
            {unlinkedTodos.map((todo) => (
              <option key={todo.id} value={todo.id}>
                {todo.title}
              </option>
            ))}
          </select>
        )}
      </section>

      <section>
        <h3 className="mb-1.5 text-xs font-medium text-gray-500">연결된 루틴</h3>
        {linkedRoutines.length === 0 ? (
          <p className="text-xs text-gray-400">연결된 루틴이 없어요.</p>
        ) : (
          <ul className="mb-2 space-y-1">
            {linkedRoutines.map((routine) => (
              <li key={routine.id} className="flex items-center gap-2 text-sm">
                <span className="flex-1 text-gray-900">{routine.title}</span>
                <span className="text-xs text-gray-400">{streakFor(routine)}일째</span>
                <button type="button" onClick={() => void linkRoutine(routine.id, null)} className="text-xs text-gray-400 hover:text-red-500">
                  연결 해제
                </button>
              </li>
            ))}
          </ul>
        )}
        {unlinkedRoutines.length > 0 && (
          <select
            value=""
            onChange={(e) => {
              if (e.target.value) void linkRoutine(e.target.value, goalId);
            }}
            className="w-full rounded border border-gray-300 px-1.5 py-1 text-xs"
          >
            <option value="">+ 기존 루틴 연결</option>
            {unlinkedRoutines.map((routine) => (
              <option key={routine.id} value={routine.id}>
                {routine.title}
              </option>
            ))}
          </select>
        )}
      </section>
    </div>
  );
}

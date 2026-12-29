import { useState } from "react";
import type { Category } from "@schedule-app/shared";
import { useCategoryFilter } from "../../context/useCategoryFilter";
import { useTodos } from "../../hooks/useTodos";

/** TODO-01: 할 일 추가 (제목, 마감일 선택, 분류, 메모). */
export function AddTodoForm() {
  const { addTodo } = useTodos();
  const { filter } = useCategoryFilter();
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [category, setCategory] = useState<Category>(filter === "work" ? "work" : "personal");
  const [expanded, setExpanded] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;

    await addTodo({
      title: trimmed,
      category,
      dueDate: dueDate || null,
      done: false,
      priority: "normal",
      order: Date.now(),
      memo: "",
      scheduledStart: null,
      scheduledEnd: null,
      linkedEventId: null,
      offsetDays: null,
      goalId: null,
    });
    setTitle("");
    setDueDate("");
    setExpanded(false);
  }

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="space-y-1.5">
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onFocus={() => setExpanded(true)}
        placeholder="할 일 추가"
        className="w-full rounded border border-gray-300 px-2 py-1.5 text-sm"
      />
      {expanded && (
        <div className="flex items-center gap-2 text-xs">
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="rounded border border-gray-300 px-1.5 py-1"
          />
          <label className="flex items-center gap-1">
            <input type="radio" name="add-todo-category" checked={category === "personal"} onChange={() => setCategory("personal")} />
            개인
          </label>
          <label className="flex items-center gap-1">
            <input type="radio" name="add-todo-category" checked={category === "work"} onChange={() => setCategory("work")} />
            업무
          </label>
          <button type="submit" className="ml-auto rounded bg-gray-900 px-2 py-1 text-white">
            추가
          </button>
        </div>
      )}
    </form>
  );
}

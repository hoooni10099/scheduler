import { useState } from "react";

export interface DraftPrepTodo {
  key: string;
  title: string;
  offsetDays: number;
}

export interface ExistingPrepTodo {
  id: string;
  title: string;
  offsetDays: number;
  done: boolean;
}

interface PrepTodoListProps {
  existing: ExistingPrepTodo[];
  drafts: DraftPrepTodo[];
  onAddDraft: (draft: DraftPrepTodo) => void;
  onRemoveDraft: (key: string) => void;
  onToggleExisting: (id: string, done: boolean) => void;
  onRemoveExisting: (id: string) => void;
}

/** PREP-01/02/05: D-N 준비 할 일 목록 — 일정 모달 안에서 추가·완료·삭제. */
export function PrepTodoList({
  existing,
  drafts,
  onAddDraft,
  onRemoveDraft,
  onToggleExisting,
  onRemoveExisting,
}: PrepTodoListProps) {
  const [title, setTitle] = useState("");
  const [offset, setOffset] = useState(7);

  const doneCount = existing.filter((t) => t.done).length;
  const total = existing.length + drafts.length;

  function handleAdd() {
    const trimmed = title.trim();
    if (!trimmed || offset < 1 || offset > 60) return;
    onAddDraft({ key: crypto.randomUUID(), title: trimmed, offsetDays: offset });
    setTitle("");
    setOffset(7);
  }

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <span className="text-sm font-medium text-gray-700">준비 할 일</span>
        {total > 0 && (
          <span className="text-xs text-gray-400">
            준비 {doneCount}/{existing.length + drafts.length}
          </span>
        )}
      </div>

      <ul className="mb-2 space-y-1">
        {existing.map((t) => (
          <li key={t.id} className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={t.done}
              onChange={(e) => onToggleExisting(t.id, e.target.checked)}
            />
            <span className={t.done ? "flex-1 text-gray-400 line-through" : "flex-1 text-gray-800"}>
              {t.title}
            </span>
            <span className="text-xs text-gray-400">D-{t.offsetDays}</span>
            <button type="button" onClick={() => onRemoveExisting(t.id)} className="text-xs text-gray-400 hover:text-red-500">
              삭제
            </button>
          </li>
        ))}
        {drafts.map((d) => (
          <li key={d.key} className="flex items-center gap-2 text-sm">
            <span className="flex-1 text-gray-800">{d.title}</span>
            <span className="text-xs text-gray-400">D-{d.offsetDays}</span>
            <button type="button" onClick={() => onRemoveDraft(d.key)} className="text-xs text-gray-400 hover:text-red-500">
              삭제
            </button>
          </li>
        ))}
      </ul>

      <div className="flex items-center gap-2">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="준비 할 일 제목"
          className="min-w-0 flex-1 rounded border border-gray-300 px-2 py-1 text-sm"
        />
        <span className="text-xs text-gray-500 whitespace-nowrap">D-</span>
        <input
          type="number"
          min={1}
          max={60}
          value={offset}
          onChange={(e) => setOffset(Number(e.target.value))}
          className="w-14 rounded border border-gray-300 px-2 py-1 text-sm"
        />
        <button
          type="button"
          onClick={handleAdd}
          className="rounded border border-gray-300 px-2 py-1 text-sm text-gray-600 hover:bg-gray-50"
        >
          추가
        </button>
      </div>
    </div>
  );
}

export type TodoFilter = "today" | "week" | "all" | "done";

const TABS: { value: TodoFilter; label: string }[] = [
  { value: "today", label: "오늘" },
  { value: "week", label: "이번 주" },
  { value: "all", label: "전체" },
  { value: "done", label: "완료됨" },
];

/** TODO-03 */
export function TodoFilterTabs({ value, onChange }: { value: TodoFilter; onChange: (f: TodoFilter) => void }) {
  return (
    <div className="flex items-center gap-1 rounded-md bg-gray-100 p-0.5 text-sm">
      {TABS.map((tab) => (
        <button
          key={tab.value}
          type="button"
          onClick={() => onChange(tab.value)}
          aria-pressed={value === tab.value}
          className={`flex-1 rounded px-2 py-1 font-medium ${
            value === tab.value ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

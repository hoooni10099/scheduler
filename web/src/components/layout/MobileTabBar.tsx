export type MobileTab = "calendar" | "todo" | "upcoming";

const TABS: { value: MobileTab; label: string; icon: string }[] = [
  { value: "calendar", label: "캘린더", icon: "📅" },
  { value: "todo", label: "할 일", icon: "✓" },
  { value: "upcoming", label: "다가오는 일정", icon: "⏰" },
];

/** PRD 4: 768px 미만 모바일 레이아웃의 하단 탭. */
export function MobileTabBar({ value, onChange }: { value: MobileTab; onChange: (tab: MobileTab) => void }) {
  return (
    <nav className="flex h-14 flex-none border-t border-gray-200 bg-white">
      {TABS.map((tab) => (
        <button
          key={tab.value}
          type="button"
          onClick={() => onChange(tab.value)}
          aria-pressed={value === tab.value}
          className={`flex flex-1 flex-col items-center justify-center gap-0.5 text-xs ${
            value === tab.value ? "text-gray-900" : "text-gray-400"
          }`}
        >
          <span aria-hidden>{tab.icon}</span>
          {tab.label}
        </button>
      ))}
    </nav>
  );
}

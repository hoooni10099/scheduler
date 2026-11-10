import type { DdayBadge as DdayBadgeData } from "@schedule-app/shared";

const STAGE_CLASSES: Record<DdayBadgeData["stage"], string> = {
  dday: "bg-[var(--color-dday-today)] text-white",
  d1: "bg-[var(--color-dday-d1)] text-white",
  "d2-3": "bg-[var(--color-dday-d23)] text-gray-900",
  tracked: "bg-[var(--color-dday-tracked)] text-white",
  none: "bg-gray-200 text-gray-700",
  past: "bg-gray-200 text-gray-500",
};

export function DdayBadge({ badge }: { badge: DdayBadgeData }) {
  return (
    <span className={`rounded px-1.5 py-0.5 text-[11px] font-semibold leading-none ${STAGE_CLASSES[badge.stage]}`}>
      {badge.label}
    </span>
  );
}

export function OverdueBadge() {
  return <span className="text-[11px] font-semibold text-[var(--color-overdue)]">지연</span>;
}

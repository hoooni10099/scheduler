import type { GoalDoc } from "@schedule-app/shared";

export const GOAL_PERIOD_LABEL: Record<GoalDoc["period"], string> = { year: "연간", month: "월간", week: "주간", day: "일간" };
export const GOAL_CATEGORY_LABEL = { personal: "개인", work: "업무" } as const;

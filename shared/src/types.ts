export type Category = "personal" | "work";

export type CategoryFilter = "all" | Category;

export type RecurrenceFreq = "daily" | "weekly" | "monthly";

/** CAL-09: repeat rule for a recurring event. `until` is a KST "YYYY-MM-DD", inclusive. */
export interface RecurrenceRule {
  freq: RecurrenceFreq;
  until: string;
}

export interface EventDoc {
  id: string;
  title: string;
  category: Category;
  allDay: boolean;
  start: Date;
  end: Date;
  memo: string;
  trackDday: boolean;
  recurrence: RecurrenceRule | null;
  /** Groups the occurrences generated from one recurring event; null for a non-recurring event. */
  recurrenceId: string | null;
  /** Soft-delete timestamp: non-null means the event is in the trash, not actually deleted. */
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export type Priority = "high" | "normal" | "low";

export interface TodoDoc {
  id: string;
  title: string;
  category: Category;
  dueDate: string | null;
  done: boolean;
  doneAt: Date | null;
  priority: Priority;
  order: number;
  memo: string;
  scheduledStart: Date | null;
  scheduledEnd: Date | null;
  linkedEventId: string | null;
  offsetDays: number | null;
  /** GOAL-01: the goal (of any period) this todo counts toward, if any. */
  goalId: string | null;
}

export type RepeatRule =
  | { type: "weekdays"; days: number[] }
  | { type: "timesPerWeek"; times: number };

export interface RoutineDoc {
  id: string;
  title: string;
  category: Category;
  repeat: RepeatRule;
  active: boolean;
  bestStreak: number;
  createdAt: Date;
  /** GOAL-01: the goal (of any period) this routine counts toward, if any. */
  goalId: string | null;
}

export type GoalPeriod = "year" | "month" | "week" | "day";

export type GoalStatus = "active" | "completed" | "archived";

/**
 * GOAL-01: a goal for a year ("2026"), month ("2026-03"), week (the Monday
 * "2026-03-09"), or day ("2026-03-09"). `parentGoalId` links it to a goal one
 * level up (year -> month -> week -> day), skipping levels is fine. Progress
 * isn't stored — see shared/src/goals.ts — so this doc only holds what a
 * goal *is*, not how far along it is.
 */
export interface GoalDoc {
  id: string;
  title: string;
  period: GoalPeriod;
  periodKey: string;
  category: Category;
  parentGoalId: string | null;
  memo: string;
  status: GoalStatus;
  /** 0-100, used only when the goal has no linked todos/routines/child goals. */
  manualProgress: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface SettingsDoc {
  timezone: string;
  notify: {
    enabled: boolean;
    time: string;
    sendWhenEmpty: boolean;
  };
  weekly: {
    enabled: boolean;
  };
  kakao: {
    connected: boolean;
    lastResult: string;
  };
}

export type NotificationStatus = "sent" | "failed" | "skipped";

export interface NotificationLogDoc {
  sentAt: Date;
  status: NotificationStatus;
  error: string | null;
  eventCount: number;
  todoCount: number;
}

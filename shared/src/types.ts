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

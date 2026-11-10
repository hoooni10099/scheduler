export type Category = "personal" | "work";

export type CategoryFilter = "all" | Category;

export interface EventDoc {
  id: string;
  title: string;
  category: Category;
  allDay: boolean;
  start: Date;
  end: Date;
  memo: string;
  trackDday: boolean;
  recurrence: string | null;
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

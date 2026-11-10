import type { Category } from "./types";

const MAX_ITEMS_PER_SECTION = 3;
const CATEGORY_LABEL: Record<Category, string> = { personal: "개인", work: "업무" };

function limitWithOverflow<T>(items: readonly T[], max = MAX_ITEMS_PER_SECTION): { shown: T[]; overflowCount: number } {
  return { shown: items.slice(0, max), overflowCount: Math.max(0, items.length - max) };
}

function withOverflowLine(lines: string[], overflowCount: number): string[] {
  return overflowCount > 0 ? [...lines, `· 외 ${overflowCount}건`] : lines;
}

function buildSection(title: string, lines: string[], emptyFallback?: string): string[] {
  if (lines.length === 0) {
    return emptyFallback == null ? [] : [title, emptyFallback];
  }
  return [title, ...lines];
}

export interface BriefingEventItem {
  title: string;
  category: Category;
  allDay: boolean;
  /** "HH:mm", required unless allDay. */
  timeLabel?: string;
}

export interface BriefingTodoItem {
  title: string;
  /** Precomputed tag such as "D-DAY" or "지연"; omitted when neither applies. */
  tag?: string;
  /** Time the todo is scheduled on the calendar (BLOCK-05), e.g. "14:00". */
  scheduledTimeLabel?: string;
  /** Title of the event this is a prep-todo for (PRD "↳ 프로젝트 발표"). */
  linkedEventTitle?: string;
}

export interface BriefingUpcomingItem {
  title: string;
  /** e.g. "D-2" */
  ddayLabel: string;
  prepProgress?: { done: number; total: number };
}

export interface BriefingRoutineItem {
  title: string;
  /** e.g. "12일째" */
  streakLabel: string;
}

function formatEventLine(item: BriefingEventItem): string {
  const time = item.allDay ? "" : `${item.timeLabel} `;
  return `· ${time}${item.title} (${CATEGORY_LABEL[item.category]})`;
}

function formatTodoLine(item: BriefingTodoItem): string {
  const time = item.scheduledTimeLabel ? `${item.scheduledTimeLabel} ` : "";
  const tag = item.tag ? ` (${item.tag})` : "";
  const linked = item.linkedEventTitle ? ` ↳ ${item.linkedEventTitle}` : "";
  return `· ${time}${item.title}${tag}${linked}`;
}

function formatUpcomingLine(item: BriefingUpcomingItem): string {
  const prep = item.prepProgress ? ` (준비 ${item.prepProgress.done}/${item.prepProgress.total})` : "";
  return `· ${item.ddayLabel} ${item.title}${prep}`;
}

function formatRoutineLine(item: BriefingRoutineItem): string {
  return `· ${item.title} (${item.streakLabel})`;
}

export interface DailyBriefingInput {
  /** e.g. "11월 12일(목)" */
  dateLabel: string;
  todayEvents: BriefingEventItem[];
  todayTodos: BriefingTodoItem[];
  routines: BriefingRoutineItem[];
  upcoming: BriefingUpcomingItem[];
}

const NO_EVENTS_TODAY = "오늘은 등록된 일정이 없어요";

/** KAKAO-03/04, ROUT-06, BLOCK-05: assembles the daily briefing message body. */
export function buildDailyBriefing(input: DailyBriefingInput): string {
  const events = limitWithOverflow(input.todayEvents);
  const todos = limitWithOverflow(input.todayTodos);
  const routines = limitWithOverflow(input.routines);
  const upcoming = limitWithOverflow(input.upcoming);

  const sections = [
    buildSection(
      "오늘 일정",
      withOverflowLine(events.shown.map(formatEventLine), events.overflowCount),
      NO_EVENTS_TODAY,
    ),
    buildSection("오늘 할 일", withOverflowLine(todos.shown.map(formatTodoLine), todos.overflowCount)),
    buildSection("오늘의 루틴", withOverflowLine(routines.shown.map(formatRoutineLine), routines.overflowCount)),
    buildSection("다가오는 일정", withOverflowLine(upcoming.shown.map(formatUpcomingLine), upcoming.overflowCount)),
  ].filter((section) => section.length > 0);

  return [`[${input.dateLabel} 오늘의 브리핑]`, "", ...sections.flatMap((s) => [...s, ""])].join("\n").trimEnd();
}

export interface WeeklyEventItem {
  /** e.g. "월" */
  weekdayLabel: string;
  timeLabel?: string;
  title: string;
  prepProgress?: { done: number; total: number };
}

export interface WeeklyTodoItem {
  weekdayLabel: string;
  title: string;
  linkedEventTitle?: string;
}

export interface WeeklyRoutineStat {
  title: string;
  done: number;
  total: number;
}

export interface WeeklyPreviewInput {
  /** e.g. "11/16(월) ~ 11/22(일)" */
  rangeLabel: string;
  todoCompletion: { done: number; total: number };
  routineStats: WeeklyRoutineStat[];
  weekEvents: WeeklyEventItem[];
  dueTodos: WeeklyTodoItem[];
}

function formatWeeklyEventLine(item: WeeklyEventItem): string {
  const time = item.timeLabel ? `${item.timeLabel} ` : "";
  const prep = item.prepProgress ? ` (준비 ${item.prepProgress.done}/${item.prepProgress.total})` : "";
  return `${item.weekdayLabel} · ${time}${item.title}${prep}`;
}

function formatWeeklyTodoLine(item: WeeklyTodoItem): string {
  const linked = item.linkedEventTitle ? ` ↳ ${item.linkedEventTitle}` : "";
  return `· ${item.title} (${item.weekdayLabel})${linked}`;
}

function formatWeekSummaryLine(input: WeeklyPreviewInput): string {
  const todoPart = `할 일 ${input.todoCompletion.done}/${input.todoCompletion.total} 완료`;
  const routinePart = input.routineStats.length
    ? ` · 루틴 ${input.routineStats.map((r) => `${r.title} ${r.done}/${r.total}`).join(", ")}`
    : "";
  return `이번 주: ${todoPart}${routinePart}`;
}

/** WEEK-02/03: assembles the weekly preview message body. */
export function buildWeeklyPreview(input: WeeklyPreviewInput): string {
  const events = limitWithOverflow(input.weekEvents);
  const dueTodos = limitWithOverflow(input.dueTodos);

  const eventLines = withOverflowLine(events.shown.map(formatWeeklyEventLine), events.overflowCount);
  const dueTodoSection = buildSection(
    "다음 주 마감 할 일",
    withOverflowLine(dueTodos.shown.map(formatWeeklyTodoLine), dueTodos.overflowCount),
  );

  const parts = [
    `[다음 주 미리보기 ${input.rangeLabel}]`,
    "",
    formatWeekSummaryLine(input),
    "",
    ...eventLines,
  ];
  if (dueTodoSection.length > 0) {
    parts.push("", ...dueTodoSection);
  }

  return parts.join("\n").trimEnd();
}

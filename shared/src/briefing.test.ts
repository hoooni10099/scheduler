import { describe, expect, it } from "vitest";
import { buildDailyBriefing, buildWeeklyPreview, type BriefingEventItem, type BriefingTodoItem } from "./briefing";

describe("buildDailyBriefing", () => {
  it("matches the PRD example format", () => {
    const text = buildDailyBriefing({
      dateLabel: "11월 12일(목)",
      todayEvents: [
        { title: "팀 회의", category: "work", allDay: false, timeLabel: "10:00" },
        { title: "운동", category: "personal", allDay: false, timeLabel: "19:00" },
      ],
      todayTodos: [
        { title: "보고서 초안 제출", tag: "D-DAY", scheduledTimeLabel: "14:00" },
        { title: "택배 반품 신청", tag: "지연" },
        { title: "발표 자료 리허설", linkedEventTitle: "프로젝트 발표" },
      ],
      routines: [
        { title: "영어 단어 30개", streakLabel: "12일째" },
        { title: "스트레칭", streakLabel: "3일째" },
      ],
      upcoming: [
        { title: "치과 예약", ddayLabel: "D-2" },
        { title: "프로젝트 발표", ddayLabel: "D-3", prepProgress: { done: 2, total: 4 } },
      ],
    });

    expect(text).toBe(
      [
        "[11월 12일(목) 오늘의 브리핑]",
        "",
        "오늘 일정",
        "· 10:00 팀 회의 (업무)",
        "· 19:00 운동 (개인)",
        "",
        "오늘 할 일",
        "· 14:00 보고서 초안 제출 (D-DAY)",
        "· 택배 반품 신청 (지연)",
        "· 발표 자료 리허설 ↳ 프로젝트 발표",
        "",
        "오늘의 루틴",
        "· 영어 단어 30개 (12일째)",
        "· 스트레칭 (3일째)",
        "",
        "다가오는 일정",
        "· D-2 치과 예약",
        "· D-3 프로젝트 발표 (준비 2/4)",
      ].join("\n"),
    );
  });

  it("shows a fallback line for a day with no events, and omits empty todo/routine/upcoming sections", () => {
    const text = buildDailyBriefing({
      dateLabel: "11월 13일(금)",
      todayEvents: [],
      todayTodos: [],
      routines: [],
      upcoming: [],
    });

    expect(text).toBe(["[11월 13일(금) 오늘의 브리핑]", "", "오늘 일정", "오늘은 등록된 일정이 없어요"].join("\n"));
  });

  it("caps each section at 3 items and adds an overflow line", () => {
    const events: BriefingEventItem[] = Array.from({ length: 5 }, (_, i) => ({
      title: `일정${i + 1}`,
      category: "work",
      allDay: true,
    }));

    const text = buildDailyBriefing({
      dateLabel: "11월 14일(토)",
      todayEvents: events,
      todayTodos: [],
      routines: [],
      upcoming: [],
    });

    expect(text).toContain("· 일정1 (업무)");
    expect(text).toContain("· 일정3 (업무)");
    expect(text).not.toContain("일정4");
    expect(text).toContain("· 외 2건");
  });

  it("shows the scheduled (time-blocked) time for a todo that has one", () => {
    const todo: BriefingTodoItem = { title: "보고서 초안", scheduledTimeLabel: "14:00" };
    const text = buildDailyBriefing({
      dateLabel: "11월 12일(목)",
      todayEvents: [],
      todayTodos: [todo],
      routines: [],
      upcoming: [],
    });

    expect(text).toContain("· 14:00 보고서 초안");
  });
});

describe("buildWeeklyPreview", () => {
  it("matches the PRD example format", () => {
    const text = buildWeeklyPreview({
      rangeLabel: "11/16(월) ~ 11/22(일)",
      todoCompletion: { done: 8, total: 10 },
      routineStats: [
        { title: "영어 단어", done: 6, total: 7 },
        { title: "스트레칭", done: 3, total: 3 },
      ],
      weekEvents: [
        { weekdayLabel: "월", timeLabel: "10:00", title: "주간 회의" },
        { weekdayLabel: "수", timeLabel: "15:00", title: "치과 예약" },
        { weekdayLabel: "금", title: "프로젝트 발표", prepProgress: { done: 2, total: 4 } },
      ],
      dueTodos: [
        { weekdayLabel: "수", title: "보고서 최종본" },
        { weekdayLabel: "목", title: "발표 자료 리허설", linkedEventTitle: "프로젝트 발표" },
      ],
    });

    expect(text).toBe(
      [
        "[다음 주 미리보기 11/16(월) ~ 11/22(일)]",
        "",
        "이번 주: 할 일 8/10 완료 · 루틴 영어 단어 6/7, 스트레칭 3/3",
        "",
        "월 · 10:00 주간 회의",
        "수 · 15:00 치과 예약",
        "금 · 프로젝트 발표 (준비 2/4)",
        "",
        "다음 주 마감 할 일",
        "· 보고서 최종본 (수)",
        "· 발표 자료 리허설 (목) ↳ 프로젝트 발표",
      ].join("\n"),
    );
  });

  it("omits the due-todo section when there are none", () => {
    const text = buildWeeklyPreview({
      rangeLabel: "11/16(월) ~ 11/22(일)",
      todoCompletion: { done: 0, total: 0 },
      routineStats: [],
      weekEvents: [],
      dueTodos: [],
    });

    expect(text).not.toContain("다음 주 마감 할 일");
    expect(text).toContain("이번 주: 할 일 0/0 완료");
  });
});

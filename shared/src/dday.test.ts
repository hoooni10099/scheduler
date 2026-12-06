import { describe, expect, it } from "vitest";
import { ddayStage, getEventDdayBadge, getTodoDdayBadge, isOverdueTodo, isPastEvent } from "./dday";

const TODAY = "2026-11-10";

describe("ddayStage boundaries", () => {
  it("classifies D-day, D-1, D-3, D-4 correctly", () => {
    expect(ddayStage(0)).toBe("dday");
    expect(ddayStage(1)).toBe("d1");
    expect(ddayStage(3)).toBe("d2-3");
    expect(ddayStage(4)).toBe("none");
    expect(ddayStage(-1)).toBe("past");
  });
});

describe("getEventDdayBadge", () => {
  it("badges a same-day all-day event as D-DAY", () => {
    const event = { trackDday: false, start: new Date("2026-11-09T15:00:00Z") }; // 2026-11-10 00:00 KST
    expect(getEventDdayBadge(event, TODAY)).toEqual({ label: "D-DAY", stage: "dday" });
  });

  it("badges a timed event the same as an all-day event on the same start date", () => {
    const timed = { trackDday: false, start: new Date("2026-11-10T01:00:00Z") }; // 10:00 KST same day
    const allDay = { trackDday: false, start: new Date("2026-11-09T15:00:00Z") }; // 00:00 KST same day
    expect(getEventDdayBadge(timed, TODAY)).toEqual(getEventDdayBadge(allDay, TODAY));
  });

  it("returns null for past events regardless of tracking", () => {
    const event = { trackDday: true, start: new Date("2026-11-08T15:00:00Z") };
    expect(getEventDdayBadge(event, TODAY)).toBeNull();
  });

  it("returns null 4+ days out when tracking is off, and a grey D-N badge when on", () => {
    const start = new Date("2026-11-14T15:00:00Z"); // 2026-11-15 KST, diff=5
    expect(getEventDdayBadge({ trackDday: false, start }, TODAY)).toBeNull();
    expect(getEventDdayBadge({ trackDday: true, start }, TODAY)).toEqual({
      label: "D-5",
      stage: "tracked",
    });
  });

  it("handles 23:59 vs 00:00 KST boundary as different calendar days", () => {
    const justBeforeMidnight = { trackDday: false, start: new Date("2026-11-10T14:59:00Z") }; // 23:59 KST 11/10
    const justAfterMidnight = { trackDday: false, start: new Date("2026-11-10T15:00:00Z") }; // 00:00 KST 11/11
    expect(getEventDdayBadge(justBeforeMidnight, TODAY)?.label).toBe("D-DAY");
    expect(getEventDdayBadge(justAfterMidnight, TODAY)?.label).toBe("D-1");
  });
});

describe("getTodoDdayBadge", () => {
  it("badges due dates the same way as events, with null for past/far dates", () => {
    expect(getTodoDdayBadge("2026-11-10", TODAY)).toEqual({ label: "D-DAY", stage: "dday" });
    expect(getTodoDdayBadge("2026-11-11", TODAY)).toEqual({ label: "D-1", stage: "d1" });
    expect(getTodoDdayBadge("2026-11-09", TODAY)).toBeNull();
    expect(getTodoDdayBadge("2026-11-20", TODAY)).toBeNull();
    expect(getTodoDdayBadge(null, TODAY)).toBeNull();
  });
});

describe("isPastEvent / isOverdueTodo", () => {
  it("flags past events for dimming, based on their end date", () => {
    expect(isPastEvent({ end: new Date("2026-11-08T15:00:00Z") }, TODAY)).toBe(true);
    expect(isPastEvent({ end: new Date("2026-11-10T01:00:00Z") }, TODAY)).toBe(false);
  });

  it("does not dim a multi-day event that started before today but hasn't ended yet", () => {
    // Started 2026-11-08, ends 2026-11-11 KST — still ongoing today.
    const ongoing = { end: new Date("2026-11-10T15:00:00Z") }; // 2026-11-11 00:00 KST
    expect(isPastEvent(ongoing, TODAY)).toBe(false);
  });

  it("flags overdue, undone todos only", () => {
    expect(isOverdueTodo({ dueDate: "2026-11-01", done: false }, TODAY)).toBe(true);
    expect(isOverdueTodo({ dueDate: "2026-11-01", done: true }, TODAY)).toBe(false);
    expect(isOverdueTodo({ dueDate: null, done: false }, TODAY)).toBe(false);
    expect(isOverdueTodo({ dueDate: "2026-11-10", done: false }, TODAY)).toBe(false);
  });
});

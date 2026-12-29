import { describe, expect, it } from "vitest";
import { computeGoalProgress, periodKeyOf, periodRange, resolveGoalProgresses, routineCompletionRatio } from "./goals";

describe("periodKeyOf", () => {
  it("day: the date itself", () => {
    expect(periodKeyOf("day", "2026-03-15")).toBe("2026-03-15");
  });

  it("week: the Monday of that week", () => {
    // 2026-03-15 is a Sunday.
    expect(periodKeyOf("week", "2026-03-15")).toBe("2026-03-09");
  });

  it("month: YYYY-MM", () => {
    expect(periodKeyOf("month", "2026-03-15")).toBe("2026-03");
  });

  it("year: YYYY", () => {
    expect(periodKeyOf("year", "2026-03-15")).toBe("2026");
  });
});

describe("periodRange", () => {
  it("day: same start and end", () => {
    expect(periodRange("day", "2026-03-15")).toEqual({ start: "2026-03-15", end: "2026-03-15" });
  });

  it("week: Monday through Sunday", () => {
    expect(periodRange("week", "2026-03-09")).toEqual({ start: "2026-03-09", end: "2026-03-15" });
  });

  it("month: handles a 31-day month", () => {
    expect(periodRange("month", "2026-01")).toEqual({ start: "2026-01-01", end: "2026-01-31" });
  });

  it("month: handles February in a leap year", () => {
    expect(periodRange("month", "2028-02")).toEqual({ start: "2028-02-01", end: "2028-02-29" });
  });

  it("month: handles February in a non-leap year", () => {
    expect(periodRange("month", "2026-02")).toEqual({ start: "2026-02-01", end: "2026-02-28" });
  });

  it("year: Jan 1 through Dec 31", () => {
    expect(periodRange("year", "2026")).toEqual({ start: "2026-01-01", end: "2026-12-31" });
  });
});

describe("routineCompletionRatio — weekdays", () => {
  it("counts only the applicable weekdays within the period", () => {
    // Mon/Wed/Fri routine over a full week (2026-03-09 Mon .. 2026-03-15 Sun): 3 applicable days.
    const done = new Set(["2026-03-09", "2026-03-13"]); // Mon and Fri done, Wed missed
    expect(routineCompletionRatio({ type: "weekdays", days: [1, 3, 5] }, done, "2026-03-09", "2026-03-15")).toBeCloseTo(2 / 3);
  });

  it("is trivially satisfied (1) when no day in the period is applicable", () => {
    // Sunday-only routine over a Mon-Fri range.
    const done = new Set<string>();
    expect(routineCompletionRatio({ type: "weekdays", days: [0] }, done, "2026-03-09", "2026-03-13")).toBe(1);
  });

  it("is 1 when every applicable day was done", () => {
    const done = new Set(["2026-03-09", "2026-03-10", "2026-03-11", "2026-03-12", "2026-03-13", "2026-03-14", "2026-03-15"]);
    expect(routineCompletionRatio({ type: "weekdays", days: [0, 1, 2, 3, 4, 5, 6] }, done, "2026-03-09", "2026-03-15")).toBe(1);
  });
});

describe("routineCompletionRatio — timesPerWeek", () => {
  it("counts whole weeks meeting the target within the period", () => {
    // Month of March 2026 spans weeks starting 2026-02-23, 03-02, 03-09, 03-16, 03-23, 03-30.
    const done = new Set([
      "2026-03-02", "2026-03-03", "2026-03-04", // week of 03-02: 3 done, meets target of 3
      "2026-03-09", "2026-03-10", // week of 03-09: only 2, misses target
    ]);
    const ratio = routineCompletionRatio({ type: "timesPerWeek", times: 3 }, done, "2026-03-01", "2026-03-31");
    // 6 weeks overlap March; only the 03-02 week meets the target.
    expect(ratio).toBeCloseTo(1 / 6);
  });

  it("is 1 when every overlapping week meets the target", () => {
    const done = new Set(["2026-03-09", "2026-03-10", "2026-03-11"]); // exactly 3 in the only week
    expect(routineCompletionRatio({ type: "timesPerWeek", times: 3 }, done, "2026-03-09", "2026-03-15")).toBe(1);
  });
});

describe("computeGoalProgress", () => {
  it("averages linked todos' completion rate", () => {
    const progress = computeGoalProgress({
      linkedTodosDone: [{ done: true }, { done: true }, { done: false }, { done: false }],
      linkedRoutineRatios: [],
      childGoalProgresses: [],
      manualProgress: 0,
    });
    expect(progress).toBe(50);
  });

  it("averages linked routine ratios (as percent)", () => {
    const progress = computeGoalProgress({
      linkedTodosDone: [],
      linkedRoutineRatios: [1, 0.5],
      childGoalProgresses: [],
      manualProgress: 0,
    });
    expect(progress).toBe(75);
  });

  it("averages child goals' already-computed progress", () => {
    const progress = computeGoalProgress({
      linkedTodosDone: [],
      linkedRoutineRatios: [],
      childGoalProgresses: [100, 50, 0],
      manualProgress: 0,
    });
    expect(progress).toBe(50);
  });

  it("averages across todos, routines, and children when more than one is linked", () => {
    const progress = computeGoalProgress({
      linkedTodosDone: [{ done: true }, { done: false }], // 50
      linkedRoutineRatios: [1], // 100
      childGoalProgresses: [],
      manualProgress: 0,
    });
    expect(progress).toBe(75);
  });

  it("falls back to manualProgress when nothing is linked", () => {
    const progress = computeGoalProgress({
      linkedTodosDone: [],
      linkedRoutineRatios: [],
      childGoalProgresses: [],
      manualProgress: 40,
    });
    expect(progress).toBe(40);
  });
});

describe("resolveGoalProgresses", () => {
  it("rolls a leaf goal's linked todos up to its parent and grandparent", () => {
    const goals = [
      { id: "year", parentGoalId: null, manualProgress: 0 },
      { id: "month", parentGoalId: "year", manualProgress: 0 },
      { id: "week", parentGoalId: "month", manualProgress: 0 },
    ];
    const todosByGoalId = new Map([["week", [{ done: true }, { done: false }]]]); // 50
    const progresses = resolveGoalProgresses(goals, todosByGoalId, new Map());
    expect(progresses.get("week")).toBe(50);
    expect(progresses.get("month")).toBe(50);
    expect(progresses.get("year")).toBe(50);
  });

  it("averages multiple children instead of just passing one value through", () => {
    const goals = [
      { id: "month", parentGoalId: null, manualProgress: 0 },
      { id: "week1", parentGoalId: "month", manualProgress: 0 },
      { id: "week2", parentGoalId: "month", manualProgress: 0 },
    ];
    const todosByGoalId = new Map([
      ["week1", [{ done: true }]], // 100
      ["week2", [{ done: false }]], // 0
    ]);
    const progresses = resolveGoalProgresses(goals, todosByGoalId, new Map());
    expect(progresses.get("month")).toBe(50);
  });

  it("falls back to manualProgress for a leaf goal with nothing linked", () => {
    const goals = [{ id: "solo", parentGoalId: null, manualProgress: 30 }];
    expect(resolveGoalProgresses(goals, new Map(), new Map()).get("solo")).toBe(30);
  });
});

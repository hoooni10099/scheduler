import { describe, expect, it } from "vitest";
import { currentStreak, nextBestStreak } from "./streak";

// 2026-11-10 is a Tuesday. Mon 11-09, Tue 11-10, Wed 11-11, Thu 11-12, Fri 11-13, Sat 11-14, Sun 11-15.
const TODAY = "2026-11-10";

describe("currentStreak — weekdays (daily routine)", () => {
  it("counts consecutive done days", () => {
    const done = new Set(["2026-11-10", "2026-11-09", "2026-11-08"]);
    expect(currentStreak({ type: "weekdays", days: [0, 1, 2, 3, 4, 5, 6] }, done, TODAY)).toBe(3);
  });

  it("does not reset to 0 just because today hasn't been done yet", () => {
    const done = new Set(["2026-11-09", "2026-11-08", "2026-11-07"]); // today missing
    expect(currentStreak({ type: "weekdays", days: [0, 1, 2, 3, 4, 5, 6] }, done, TODAY)).toBe(3);
  });

  it("breaks the streak on a missed required day in the past", () => {
    const done = new Set(["2026-11-10"]); // yesterday (11-09) missing
    expect(currentStreak({ type: "weekdays", days: [0, 1, 2, 3, 4, 5, 6] }, done, TODAY)).toBe(1);
  });

  it("skips days that aren't scheduled instead of breaking the streak", () => {
    // Mon/Wed/Fri routine; today is Thursday (not scheduled) and not done.
    const done = new Set(["2026-11-11", "2026-11-09"]); // Wed, Mon done; Tue/Thu/Sat/Sun irrelevant
    expect(currentStreak({ type: "weekdays", days: [1, 3, 5] }, done, "2026-11-12")).toBe(2);
  });
});

describe("currentStreak — timesPerWeek", () => {
  it("counts consecutive weeks meeting the target, Monday-start weeks", () => {
    const done = new Set([
      "2026-11-09",
      "2026-11-10", // current week (Mon 11-09 start), only 2 so far: in progress, not yet counted
      "2026-11-02",
      "2026-11-03",
      "2026-11-04", // previous week: 3 done, meets target
      "2026-10-26",
      "2026-10-27", // week before that: only 2, fails target
    ]);
    expect(currentStreak({ type: "timesPerWeek", times: 3 }, done, TODAY)).toBe(1);
  });

  it("does not break the streak for the current, still-in-progress week", () => {
    const done = new Set(["2026-11-02", "2026-11-03", "2026-11-04"]); // only previous week done
    expect(currentStreak({ type: "timesPerWeek", times: 3 }, done, TODAY)).toBe(1);
  });
});

describe("nextBestStreak", () => {
  it("only grows, keeping the higher of current and previous best", () => {
    expect(nextBestStreak(2, 5)).toBe(5);
    expect(nextBestStreak(7, 5)).toBe(7);
  });
});

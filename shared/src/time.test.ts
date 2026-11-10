import { describe, expect, it } from "vitest";
import {
  addDaysToDateString,
  diffInDays,
  kstWallTimeToInstant,
  startOfWeekMonday,
  toKSTDateString,
  todayKST,
  weekdayOf,
} from "./time";

describe("toKSTDateString", () => {
  it("23:59 KST and 00:00 KST on either side of midnight map to different dates", () => {
    // 2026-11-02 23:59 KST == 2026-11-02 14:59 UTC
    expect(toKSTDateString(new Date("2026-11-02T14:59:00Z"))).toBe("2026-11-02");
    // 2026-11-03 00:00 KST == 2026-11-02 15:00 UTC
    expect(toKSTDateString(new Date("2026-11-02T15:00:00Z"))).toBe("2026-11-03");
  });

  it("is independent of the host process timezone", () => {
    const originalTZ = process.env.TZ;
    process.env.TZ = "America/New_York";
    try {
      expect(toKSTDateString(new Date("2026-11-02T15:00:00Z"))).toBe("2026-11-03");
    } finally {
      process.env.TZ = originalTZ;
    }
  });
});

describe("todayKST", () => {
  it("formats the given instant as a KST date string", () => {
    expect(todayKST(new Date("2026-01-01T15:00:00Z"))).toBe("2026-01-02");
  });
});

describe("diffInDays / addDaysToDateString", () => {
  it("computes day differences across month boundaries", () => {
    expect(diffInDays("2026-10-27", "2026-11-03")).toBe(7);
    expect(addDaysToDateString("2026-11-03", -7)).toBe("2026-10-27");
  });

  it("computes day differences across year boundaries", () => {
    expect(diffInDays("2025-12-28", "2026-01-02")).toBe(5);
    expect(addDaysToDateString("2026-01-02", -5)).toBe("2025-12-28");
  });

  it("returns 0 for the same date and negative for past dates", () => {
    expect(diffInDays("2026-11-03", "2026-11-03")).toBe(0);
    expect(diffInDays("2026-11-03", "2026-11-01")).toBe(-2);
  });
});

describe("weekdayOf / startOfWeekMonday", () => {
  it("knows Sunday=0 .. Saturday=6", () => {
    expect(weekdayOf("2026-11-09")).toBe(1); // Monday
    expect(weekdayOf("2026-11-15")).toBe(0); // Sunday
  });

  it("returns the Monday of the containing ISO week", () => {
    expect(startOfWeekMonday("2026-11-15")).toBe("2026-11-09"); // Sunday -> previous Monday
    expect(startOfWeekMonday("2026-11-09")).toBe("2026-11-09"); // Monday -> itself
    expect(startOfWeekMonday("2026-11-11")).toBe("2026-11-09"); // Wednesday
  });
});

describe("kstWallTimeToInstant", () => {
  it("treats the date+time as KST wall-clock regardless of host timezone", () => {
    // 2026-11-10 10:00 KST == 2026-11-10 01:00 UTC
    expect(kstWallTimeToInstant("2026-11-10", "10:00").toISOString()).toBe("2026-11-10T01:00:00.000Z");
    expect(toKSTDateString(kstWallTimeToInstant("2026-11-10", "10:00"))).toBe("2026-11-10");
  });

  it("rolls over to the correct UTC day for early KST hours", () => {
    // 2026-11-10 03:00 KST == 2026-11-09 18:00 UTC
    expect(kstWallTimeToInstant("2026-11-10", "03:00").toISOString()).toBe("2026-11-09T18:00:00.000Z");
  });
});

import { describe, expect, it } from "vitest";
import { generateRecurrenceDates, generateRecurringEventInputs, MAX_RECURRENCE_OCCURRENCES, shiftEventToDate } from "./recurrence";
import { kstWallTimeToInstant } from "./time";

describe("generateRecurrenceDates", () => {
  it("includes the start date and steps daily up to (and including) until", () => {
    expect(generateRecurrenceDates("2026-11-10", { freq: "daily", until: "2026-11-13" })).toEqual([
      "2026-11-10",
      "2026-11-11",
      "2026-11-12",
      "2026-11-13",
    ]);
  });

  it("steps weekly across a month boundary", () => {
    expect(generateRecurrenceDates("2026-11-20", { freq: "weekly", until: "2026-12-11" })).toEqual([
      "2026-11-20",
      "2026-11-27",
      "2026-12-04",
      "2026-12-11",
    ]);
  });

  it("steps monthly and clamps month-end overflow", () => {
    expect(generateRecurrenceDates("2026-01-31", { freq: "monthly", until: "2026-04-01" })).toEqual([
      "2026-01-31",
      "2026-02-28",
      "2026-03-28",
    ]);
  });

  it("stops before until when until falls between occurrences", () => {
    expect(generateRecurrenceDates("2026-11-10", { freq: "weekly", until: "2026-11-25" })).toEqual([
      "2026-11-10",
      "2026-11-17",
      "2026-11-24",
    ]);
  });

  it("never exceeds the hard occurrence cap even with a far-future until", () => {
    const dates = generateRecurrenceDates("2026-01-01", { freq: "daily", until: "2099-01-01" });
    expect(dates).toHaveLength(MAX_RECURRENCE_OCCURRENCES);
  });
});

describe("shiftEventToDate", () => {
  it("preserves time-of-day and duration for a timed event", () => {
    const start = kstWallTimeToInstant("2026-11-10", "14:00");
    const end = kstWallTimeToInstant("2026-11-10", "15:30");
    const shifted = shiftEventToDate(start, end, "2026-11-17");
    expect(shifted.start.toISOString()).toBe(kstWallTimeToInstant("2026-11-17", "14:00").toISOString());
    expect(shifted.end.toISOString()).toBe(kstWallTimeToInstant("2026-11-17", "15:30").toISOString());
  });

  it("preserves a multi-day span for an all-day event", () => {
    const start = kstWallTimeToInstant("2026-11-10", "00:00");
    const end = kstWallTimeToInstant("2026-11-11", "00:00"); // inclusive last day = 1박2일
    const shifted = shiftEventToDate(start, end, "2026-11-24");
    expect(shifted.start.toISOString()).toBe(kstWallTimeToInstant("2026-11-24", "00:00").toISOString());
    expect(shifted.end.toISOString()).toBe(kstWallTimeToInstant("2026-11-25", "00:00").toISOString());
  });
});

describe("generateRecurringEventInputs", () => {
  it("expands a base event into one input per occurrence, carrying over other fields", () => {
    const base = {
      title: "스탠드업",
      allDay: false,
      start: kstWallTimeToInstant("2026-11-10", "10:00"),
      end: kstWallTimeToInstant("2026-11-10", "10:30"),
    };
    const inputs = generateRecurringEventInputs(base, { freq: "daily", until: "2026-11-12" });

    expect(inputs).toHaveLength(3);
    expect(inputs.every((i) => i.title === "스탠드업" && !i.allDay)).toBe(true);
    expect(inputs.map((i) => i.start.toISOString())).toEqual([
      kstWallTimeToInstant("2026-11-10", "10:00").toISOString(),
      kstWallTimeToInstant("2026-11-11", "10:00").toISOString(),
      kstWallTimeToInstant("2026-11-12", "10:00").toISOString(),
    ]);
  });
});

import { describe, expect, it } from "vitest";
import { getHolidayName } from "./holidays";

describe("getHolidayName", () => {
  it("returns the holiday name for a known date", () => {
    expect(getHolidayName("2026-01-01")).toBe("신정");
    expect(getHolidayName("2026-02-17")).toBe("설날");
  });

  it("returns null for a non-holiday date", () => {
    expect(getHolidayName("2026-02-19")).toBeNull();
  });

  it("combines multiple holidays that fall on the same date", () => {
    expect(getHolidayName("2025-05-05")).toBe("어린이날·부처님오신날");
  });
});

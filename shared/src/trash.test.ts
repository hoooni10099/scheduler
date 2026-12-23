import { describe, expect, it } from "vitest";
import { isTrashExpired, TRASH_RETENTION_DAYS } from "./trash";

describe("isTrashExpired", () => {
  it("is not expired right after deletion", () => {
    expect(isTrashExpired(new Date("2026-12-01T00:00:00Z"), "2026-12-01")).toBe(false);
  });

  it("is not expired one day short of the retention window", () => {
    expect(isTrashExpired(new Date("2026-12-01T00:00:00Z"), "2026-12-30")).toBe(false);
  });

  it("is expired exactly at the retention window", () => {
    expect(isTrashExpired(new Date("2026-12-01T00:00:00Z"), "2026-12-31")).toBe(true);
  });

  it("is expired well past the retention window", () => {
    expect(isTrashExpired(new Date("2026-01-01T00:00:00Z"), "2026-12-31")).toBe(true);
  });

  it("uses a 30-day retention window", () => {
    expect(TRASH_RETENTION_DAYS).toBe(30);
  });
});

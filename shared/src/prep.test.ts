import { describe, expect, it } from "vitest";
import { computePrepDueDate, recalcPrepTodosForEventMove, type PrepRecalcTodo } from "./prep";

describe("computePrepDueDate", () => {
  it("subtracts N days across a month boundary", () => {
    expect(computePrepDueDate("2026-11-03", 7)).toBe("2026-10-27");
  });

  it("subtracts N days across a year boundary", () => {
    expect(computePrepDueDate("2026-01-02", 5)).toBe("2025-12-28");
  });
});

interface Todo extends PrepRecalcTodo {
  id: string;
}

describe("recalcPrepTodosForEventMove", () => {
  const base: Todo[] = [
    { id: "t1", linkedEventId: "e1", offsetDays: 7, done: false, dueDate: "2026-10-27" },
    { id: "t2", linkedEventId: "e1", offsetDays: 3, done: true, dueDate: "2026-10-31" },
    { id: "t3", linkedEventId: "e2", offsetDays: 2, done: false, dueDate: "2026-11-01" },
    { id: "t4", linkedEventId: null, offsetDays: null, done: false, dueDate: "2026-11-05" },
  ];

  it("recomputes due dates only for incomplete todos linked to the moved event", () => {
    const result = recalcPrepTodosForEventMove(base, "e1", "2026-11-10");

    expect(result.find((t) => t.id === "t1")?.dueDate).toBe("2026-11-03"); // incomplete, recalculated
    expect(result.find((t) => t.id === "t2")?.dueDate).toBe("2026-10-31"); // done, untouched
    expect(result.find((t) => t.id === "t3")?.dueDate).toBe("2026-11-01"); // different event, untouched
    expect(result.find((t) => t.id === "t4")?.dueDate).toBe("2026-11-05"); // not linked, untouched
  });

  it("returns the same object reference for untouched todos", () => {
    const result = recalcPrepTodosForEventMove(base, "e1", "2026-11-10");
    expect(result.find((t) => t.id === "t2")).toBe(base[1]);
    expect(result.find((t) => t.id === "t3")).toBe(base[2]);
  });
});

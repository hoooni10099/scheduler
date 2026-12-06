import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TodayProvider } from "./TodayContext";
import { useToday } from "./useToday";

function Probe() {
  const today = useToday();
  return <div data-testid="today">{today}</div>;
}

describe("TodayProvider", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("flips to the next KST date at KST midnight, with no reload", () => {
    // 2026-11-10 23:59:00 KST == 2026-11-10 14:59:00 UTC
    vi.setSystemTime(new Date("2026-11-10T14:59:00Z"));
    render(
      <TodayProvider>
        <Probe />
      </TodayProvider>,
    );
    expect(screen.getByTestId("today").textContent).toBe("2026-11-10");

    act(() => {
      vi.advanceTimersByTime(61_000); // past the 1-minute gap to midnight + 1s buffer
    });

    expect(screen.getByTestId("today").textContent).toBe("2026-11-11");
  });

  it("recomputes on visibilitychange, covering a timer that fired late in a backgrounded tab", () => {
    vi.setSystemTime(new Date("2026-11-10T14:59:00Z"));
    render(
      <TodayProvider>
        <Probe />
      </TodayProvider>,
    );
    expect(screen.getByTestId("today").textContent).toBe("2026-11-10");

    // Time moves past KST midnight without the scheduled timer having fired yet.
    vi.setSystemTime(new Date("2026-11-10T15:00:00Z"));
    Object.defineProperty(document, "visibilityState", { value: "visible", configurable: true });

    act(() => {
      document.dispatchEvent(new Event("visibilitychange"));
    });

    expect(screen.getByTestId("today").textContent).toBe("2026-11-11");
  });

  it("recomputes on window focus", () => {
    vi.setSystemTime(new Date("2026-11-10T14:59:00Z"));
    render(
      <TodayProvider>
        <Probe />
      </TodayProvider>,
    );
    expect(screen.getByTestId("today").textContent).toBe("2026-11-10");

    vi.setSystemTime(new Date("2026-11-10T15:00:00Z"));
    act(() => {
      window.dispatchEvent(new Event("focus"));
    });

    expect(screen.getByTestId("today").textContent).toBe("2026-11-11");
  });
});

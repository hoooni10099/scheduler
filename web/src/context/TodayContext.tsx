import { useEffect, useState, type ReactNode } from "react";
import { msUntilNextKSTMidnight, todayKST } from "@schedule-app/shared";
import { TodayContext } from "./today-context";

/**
 * Keeps a single "today" (KST calendar date) in sync for the whole app, so a
 * tab left open across KST midnight updates D-day badges and the Todo
 * panel's "오늘" filter without a reload. Also re-checks when the tab
 * regains visibility/focus, since a long-sleeping tab's timer can fire late.
 */
export function TodayProvider({ children }: { children: ReactNode }) {
  const [today, setToday] = useState(() => todayKST());

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;

    const recompute = () => setToday(todayKST());

    const scheduleNext = () => {
      // +1s buffer so the timer fires just after, never just before, midnight.
      timer = setTimeout(() => {
        recompute();
        scheduleNext();
      }, msUntilNextKSTMidnight() + 1000);
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") recompute();
    };

    scheduleNext();
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("focus", recompute);

    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("focus", recompute);
    };
  }, []);

  return <TodayContext.Provider value={today}>{children}</TodayContext.Provider>;
}

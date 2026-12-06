import { useContext } from "react";
import { TodayContext } from "./today-context";

/** Today's KST calendar date, refreshed at midnight and on tab focus/visibility. */
export function useToday(): string {
  const today = useContext(TodayContext);
  if (today == null) throw new Error("useToday must be used within a TodayProvider");
  return today;
}

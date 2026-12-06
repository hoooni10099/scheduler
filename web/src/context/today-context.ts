import { createContext } from "react";

/** The current KST calendar date ("YYYY-MM-DD"), kept fresh across KST midnight. */
export const TodayContext = createContext<string | null>(null);

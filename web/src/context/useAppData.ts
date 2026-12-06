import { useContext } from "react";
import { DataContext, type DataContextValue } from "./data-context";

export function useAppData(): DataContextValue {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error("useAppData must be used within a DataProvider");
  return ctx;
}

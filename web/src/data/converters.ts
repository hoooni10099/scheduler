import { Timestamp } from "firebase/firestore";

export function tsToDate(ts: Timestamp | null | undefined): Date | null {
  return ts ? ts.toDate() : null;
}

export function dateToTs(date: Date): Timestamp {
  return Timestamp.fromDate(date);
}

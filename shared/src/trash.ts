import { diffInDays, toKSTDateString } from "./time";

/** How long a soft-deleted event stays in the trash before it's eligible for permanent purge. */
export const TRASH_RETENTION_DAYS = 30;

/** Whether an event soft-deleted at `deletedAt` has sat in the trash long enough to purge. */
export function isTrashExpired(deletedAt: Date, todayStr: string): boolean {
  return diffInDays(toKSTDateString(deletedAt), todayStr) >= TRASH_RETENTION_DAYS;
}

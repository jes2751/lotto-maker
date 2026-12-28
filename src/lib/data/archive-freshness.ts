const DAY_MS = 24 * 60 * 60 * 1000;
const KST_OFFSET_MS = 9 * 60 * 60 * 1000;

export type ArchiveFreshness = "within_update_window" | "stale" | "unavailable";

/**
 * Estimate archive freshness from the stored draw date, not a live source check.
 * The weekly local archive job targets Sunday 10:15 KST. Allow the full
 * following Sunday for the job and deployment to finish before reporting stale.
 */
export function getArchiveFreshness(drawDate: string | null, now = new Date()): ArchiveFreshness {
  if (!drawDate || !/^\d{4}-\d{2}-\d{2}$/.test(drawDate) || !Number.isFinite(now.getTime())) {
    return "unavailable";
  }
  const utcDate = Date.parse(`${drawDate}T00:00:00Z`);
  if (!Number.isFinite(utcDate) || new Date(utcDate).toISOString().slice(0, 10) !== drawDate) {
    return "unavailable";
  }
  const drawStartKst = utcDate - KST_OFFSET_MS;
  if (now.getTime() < drawStartKst) {
    return "unavailable";
  }

  // A Saturday draw is overdue when the Monday following the next draw begins.
  return now.getTime() >= drawStartKst + 9 * DAY_MS ? "stale" : "within_update_window";
}

/** True when the next weekly archive update is scheduled to have started. */
export function isArchiveUpdateDue(drawDate: string, now = new Date()): boolean {
  const utcDate = Date.parse(`${drawDate}T00:00:00Z`);
  if (!Number.isFinite(utcDate) || getArchiveFreshness(drawDate, now) === "unavailable") {
    return false;
  }
  const nextScheduledUpdate = utcDate - KST_OFFSET_MS + 8 * DAY_MS + (10 * 60 + 15) * 60 * 1000;
  return now.getTime() >= nextScheduledUpdate;
}

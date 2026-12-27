import type { Draw } from "@/types/lotto";
import { getArchiveFreshness, isArchiveUpdateDue } from "./archive-freshness";
import { mergeDraws } from "./draw-sync";

export function planArchiveUpdate(baseDraws: Draw[], newDraws: Draw[], now = new Date()) {
  if (baseDraws.length === 0) {
    throw new Error("Local draw archive is empty.");
  }

  let merged = [...baseDraws].sort((left, right) => left.round - right.round);
  let latest = merged.at(-1)!;

  // Round continuity is required before any new data is considered publishable.
  for (const draw of newDraws) {
    if (draw.round !== latest.round + 1 || draw.drawDate <= latest.drawDate) {
      throw new Error("New archive records must continue the existing round and date sequence.");
    }
    merged = mergeDraws(merged, draw);
    latest = draw;
  }

  return {
    draws: merged.reverse(),
    latest,
    complete: getArchiveFreshness(latest.drawDate, now) === "within_update_window"
      && !isArchiveUpdateDue(latest.drawDate, now)
  };
}

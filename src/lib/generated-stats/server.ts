import {
  getGeneratedRoundStats,
  listGeneratedRecordsForRound,
  saveGeneratedRoundStatsSnapshot
} from "@/lib/firebase/admin";
import { buildGeneratedStatsViewModel, getTargetRound, type GeneratedStatsSnapshot } from "@/lib/generated-stats/shared";
import type { Draw } from "@/types/lotto";

export async function getGeneratedStatsSnapshot(latestDraw: Draw | null): Promise<GeneratedStatsSnapshot> {
  const currentTargetRound = getTargetRound(latestDraw);

  if (currentTargetRound) {
    const aggregate = await getGeneratedRoundStats(currentTargetRound);

    if (aggregate) {
      return aggregate;
    }
  }

  const [currentRecords, evaluatedRecords] = await Promise.all([
    currentTargetRound ? listGeneratedRecordsForRound(currentTargetRound) : Promise.resolve([]),
    latestDraw ? listGeneratedRecordsForRound(latestDraw.round) : Promise.resolve([])
  ]);

  const allRecords = [...currentRecords, ...evaluatedRecords];
  const sourceRecordCount = allRecords.length;
  const recomputedSnapshot: GeneratedStatsSnapshot = {
    source: "recomputed",
    computedAt: sourceRecordCount > 0 ? new Date().toISOString() : null,
    sourceRecordCount,
    view: buildGeneratedStatsViewModel(allRecords, latestDraw)
  };

  if (currentTargetRound && sourceRecordCount > 0) {
    try {
      await saveGeneratedRoundStatsSnapshot(currentTargetRound, recomputedSnapshot);
      return {
        ...recomputedSnapshot,
        source: "aggregate"
      };
    } catch (error) {
      console.warn("[generated-stats] failed to backfill aggregate snapshot", error);
    }
  }

  return {
    ...recomputedSnapshot,
    source: sourceRecordCount > 0 ? "recomputed" : "empty"
  };
}

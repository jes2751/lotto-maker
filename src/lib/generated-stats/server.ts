import { getGeneratedRoundStats } from "@/lib/firebase/admin";
import { buildGeneratedStatsViewModel, getTargetRound, type GeneratedStatsSnapshot } from "@/lib/generated-stats/shared";
import type { Draw } from "@/types/lotto";

export async function getGeneratedStatsSnapshot(latestDraw: Draw | null): Promise<GeneratedStatsSnapshot> {
  const target = getTargetRound(latestDraw);
  if (target) {
    const aggregate = await getGeneratedRoundStats(target);
    if (aggregate) return aggregate;
  }
  return { source: "empty", computedAt: null, sourceRecordCount: 0, view: buildGeneratedStatsViewModel([], latestDraw) };
}

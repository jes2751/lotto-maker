import { jsonError, jsonSuccess } from "@/lib/http";
import { drawRepository } from "@/lib/lotto";
import { getArchiveFreshness } from "@/lib/data/archive-freshness";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const latest = await drawRepository.getLatest();
    const dataFreshness = getArchiveFreshness(latest?.drawDate ?? null);
    if (!latest || dataFreshness === "unavailable") {
      return jsonError("ARCHIVE_UNAVAILABLE", "Draw archive is unavailable.", 503);
    }

    return jsonSuccess({
      status: dataFreshness === "stale" ? "degraded" : "healthy",
      dataSource: "local_archive",
      dataFreshness,
      // Draw date, not the time of the last successful upstream request.
      lastDrawUpdate: latest.drawDate,
      lastDrawUpdateMeaning: "draw_date",
      latestDrawRound: latest.round,
      latestDrawDate: latest.drawDate,
      version: "1.0.0"
    });
  } catch (error) {
    console.error("Draw archive health check failed", error);
    return jsonError("ARCHIVE_UNAVAILABLE", "Draw archive is unavailable.", 503);
  }
}

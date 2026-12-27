import { writeFile } from "node:fs/promises";
import path from "node:path";

import { fetchNewOfficialDraws, serializeDrawsModule, shouldRunSundaySync } from "../src/lib/data/draw-sync";
import { localDraws } from "../src/lib/data/local-draws";
import { planArchiveUpdate } from "../src/lib/data/archive-sync-plan";

async function main() {
  const dryRun = process.argv.includes("--dry-run");
  const baseDraws = [...localDraws].sort((left, right) => left.round - right.round);
  const latestStoredDraw = baseDraws.at(-1);
  if (!latestStoredDraw) {
    throw new Error("Local draw archive is empty.");
  }
  const lastKnownRound = latestStoredDraw.round;

  console.log(`Fetching new official draws starting after round ${lastKnownRound}...`);
  const newDraws = await fetchNewOfficialDraws(lastKnownRound);
  const plan = planArchiveUpdate(baseDraws, newDraws);

  if (!shouldRunSundaySync() && !dryRun) {
    console.warn("Warning: draw sync is designed for Sunday runs in Asia/Seoul.");
  }

  console.log(`Found ${newDraws.length} new official draw(s).`);

  if (dryRun) {
    console.log("--- Dry-run: Retrieved draws ---");
    for (const draw of newDraws) {
      console.log(`Round ${draw.round} (${draw.drawDate}): numbers=[${draw.numbers.join(", ")}], bonus=${draw.bonus}`);
    }
  }

  const targetPath = path.join(process.cwd(), "src", "lib", "data", "local-draws.ts");

  if (!plan.complete) {
    if (!dryRun && newDraws.length > 0) {
      const candidatePath = path.join(path.dirname(targetPath), "local-draws-incomplete.ts.tmp");
      await writeFile(candidatePath, serializeDrawsModule(plan.draws, "localDraws"), "utf8");
      console.warn(`Partial candidate preserved at ${candidatePath}; canonical archive not changed.`);
    }
    throw new Error(`Archive update is incomplete at round ${plan.latest.round}. A newer draw is due or its availability could not be verified.`);
  }

  if (dryRun) return;

  if (newDraws.length === 0) {
    console.log(`No newer draw returned after round ${lastKnownRound}; upstream availability was not verified.`);
    return;
  }

  await writeFile(targetPath, serializeDrawsModule(plan.draws, "localDraws"), "utf8");
  console.log(`Updated local draw archive through round ${plan.latest.round}.`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});

import type { Draw } from "@/types/lotto";
import { validateDraw } from "./draw-validation";

export function mergeDraws(existing: Draw[], incoming: Draw): Draw[] {
  const filtered = existing.filter((draw) => draw.round !== incoming.round);
  const merged = [...filtered, incoming].sort((left, right) => left.round - right.round);

  const seen = new Set<number>();
  for (const draw of merged) {
    if (seen.has(draw.round)) {
      throw new Error(`Duplicate round detected: ${draw.round}`);
    }

    seen.add(draw.round);
    validateDraw(draw);
  }

  return merged;
}

export function shouldRunSundaySync(date = new Date(), timeZone = "Asia/Seoul"): boolean {
  const formatter = new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    timeZone
  });

  return formatter.format(date) === "Sun";
}

export function serializeDrawsModule(draws: Draw[], exportName = "seedDraws"): string {
  const lines = draws.map((draw) => {
    const optionalFields = [
      draw.totalPrize != null ? `totalPrize: ${draw.totalPrize}` : null,
      draw.firstPrize != null ? `firstPrize: ${draw.firstPrize}` : null,
      draw.winnerCount != null ? `winnerCount: ${draw.winnerCount}` : null
    ]
      .filter(Boolean)
      .join(", ");

    const suffix = optionalFields ? `, ${optionalFields}` : "";

    return `  { id: ${draw.id}, round: ${draw.round}, drawDate: "${draw.drawDate}", numbers: [${draw.numbers.join(", ")}], bonus: ${draw.bonus}${suffix} }`;
  });

  return `import type { Draw } from "@/types/lotto";\n\nexport const ${exportName}: Draw[] = [\n${lines.join(",\n")}\n];\n`;
}

export function serializeSeedDrawsModule(draws: Draw[]): string {
  return serializeDrawsModule(draws, "seedDraws");
}

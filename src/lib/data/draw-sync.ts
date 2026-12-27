// Compatibility facade: existing callers can keep importing from draw-sync.
export { validateDraw, normalizeOfficialDraw } from "./draw-validation";
export { fetchOfficialDraw, fetchLatestOfficialDrawSince, fetchNewOfficialDraws } from "./official-draw-client";
export { mergeDraws, shouldRunSundaySync, serializeDrawsModule, serializeSeedDrawsModule } from "./archive-serialization";

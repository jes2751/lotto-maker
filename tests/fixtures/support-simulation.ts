// Synthetic-only simulation: this module is imported by tests, never by the application.
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

type Kind = "report" | "privacy";
type StoredTicket = { kind: Kind; digest: Buffer; status: "pending" };

export function createSupportSimulation() {
  const tickets = new Map<string, StoredTicket>();
  const digest = (code: string) => createHash("sha256").update(code).digest();

  function submitFixture(kind: Kind, fixture: "test-report" | "test-privacy") {
    if ((kind === "report" && fixture !== "test-report") || (kind === "privacy" && fixture !== "test-privacy")) throw new Error("Only matching synthetic fixtures are accepted.");
    const ticket = "fixture-" + randomBytes(16).toString("hex");
    const code = randomBytes(32).toString("base64url");
    tickets.set(ticket, { kind, digest: digest(code), status: "pending" });
    return { ticket, code, simulated: true as const };
  }

  function lookupFixture(ticket: string, code: string) {
    const entry = tickets.get(ticket);
    if (!entry || code.length !== 43 || !timingSafeEqual(entry.digest, digest(code))) return null;
    return { kind: entry.kind, status: entry.status, simulated: true as const };
  }

  return { submitFixture, lookupFixture };
}

import type { Draw } from "@/types/lotto";
import { fromFirestoreValue, toFirestoreValue, type FirestoreDocument, type FirestorePrimitive } from "./firestore-codec";

export interface LottoDrawRecord extends Draw {
  source: "official-sync";
  syncedAt: string;
}

export function toLottoDrawRecord(draw: Draw, syncedAt = new Date().toISOString()): LottoDrawRecord {
  return {
    ...draw,
    source: "official-sync",
    syncedAt
  };
}

export function getLottoDrawDocumentId(round: number) {
  return String(round);
}

export function recordToFirestoreFields(record: LottoDrawRecord) {
  return Object.fromEntries(
    Object.entries(record)
      .filter(([_, value]) => value !== undefined)
      .map(([key, value]) => [key, toFirestoreValue(value as FirestorePrimitive)])
  );
}

export function parseDrawDocument(document: FirestoreDocument): LottoDrawRecord {
  const fields = Object.fromEntries(
    Object.entries(document.fields ?? {}).map(([key, value]) => [key, fromFirestoreValue(value)])
  ) as unknown as LottoDrawRecord;

  return {
    id: Number(fields.id),
    round: Number(fields.round),
    drawDate: String(fields.drawDate),
    numbers: (fields.numbers as number[]).map(Number),
    bonus: Number(fields.bonus),
    totalPrize: fields.totalPrize == null ? null : Number(fields.totalPrize),
    firstPrize: fields.firstPrize == null ? null : Number(fields.firstPrize),
    winnerCount: fields.winnerCount == null ? null : Number(fields.winnerCount),
    source: "official-sync",
    syncedAt: String(fields.syncedAt)
  };
}

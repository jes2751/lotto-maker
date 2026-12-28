import assert from "node:assert/strict";
import test from "node:test";
import { fromFirestoreValue, toFirestoreValue } from "../src/lib/firebase/firestore-codec";
import { getLottoDrawDocumentId, parseDrawDocument, recordToFirestoreFields, toLottoDrawRecord } from "../src/lib/firebase/draw-record-codec";
import * as admin from "../src/lib/firebase/admin";

test("Firestore value codec preserves primitive, array and map representations", () => {
  const value = {
    string: "historical",
    integer: 0,
    decimal: 1.25,
    boolean: false,
    empty: null,
    list: [1, "two", null],
    nested: { count: 2 }
  };
  assert.deepEqual(fromFirestoreValue(toFirestoreValue(value)), value);
  assert.deepEqual(toFirestoreValue(0), { integerValue: "0" });
  assert.deepEqual(toFirestoreValue(false), { booleanValue: false });
  assert.deepEqual(toFirestoreValue(undefined), { nullValue: null });
  assert.equal(fromFirestoreValue({ timestampValue: "2026-01-01T00:00:00Z" }), "2026-01-01T00:00:00Z");
  assert.deepEqual(fromFirestoreValue({ arrayValue: {} }), []);
  assert.deepEqual(fromFirestoreValue({ mapValue: {} }), {});
  assert.equal(fromFirestoreValue({}), null);
});

test("historical draw record codec preserves document shape and optional fields", () => {
  const record = toLottoDrawRecord({
    id: 1, round: 1, drawDate: "2002-12-07",
    numbers: [10, 23, 29, 33, 37, 40], bonus: 16,
    totalPrize: 0, firstPrize: null
  }, "2026-04-01T00:00:00Z");

  const fields = recordToFirestoreFields(record);
  assert.deepEqual(fields.round, { integerValue: "1" });
  assert.deepEqual(fields.totalPrize, { integerValue: "0" });
  assert.deepEqual(fields.firstPrize, { nullValue: null });
  assert.equal("winnerCount" in fields, false);
  const document = { name: "fixture", fields };
  assert.deepEqual(parseDrawDocument(document), { ...record, winnerCount: null });
});

test("admin compatibility exports retain draw mapping functions", () => {
  assert.equal(admin.toLottoDrawRecord, toLottoDrawRecord);
  assert.equal(admin.getLottoDrawDocumentId, getLottoDrawDocumentId);
});

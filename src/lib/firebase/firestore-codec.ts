export type FirestorePrimitive =
  | string
  | number
  | boolean
  | null
  | FirestorePrimitive[]
  | { [key: string]: FirestorePrimitive };

export interface FirestoreDocument {
  name: string;
  fields?: Record<string, FirestoreValue>;
}

export interface FirestoreValue {
  stringValue?: string;
  integerValue?: string;
  doubleValue?: number;
  booleanValue?: boolean;
  timestampValue?: string;
  nullValue?: null;
  arrayValue?: { values?: FirestoreValue[] };
  mapValue?: { fields?: Record<string, FirestoreValue> };
}

export function toFirestoreValue(value: FirestorePrimitive | undefined): FirestoreValue {
  if (value === null || value === undefined) {
    return { nullValue: null };
  }

  if (typeof value === "string") {
    return { stringValue: value };
  }

  if (typeof value === "boolean") {
    return { booleanValue: value };
  }

  if (typeof value === "number") {
    if (Number.isInteger(value)) {
      return { integerValue: String(value) };
    }

    return { doubleValue: value };
  }

  if (Array.isArray(value)) {
    return {
      arrayValue: {
        values: value.map((item) => toFirestoreValue(item))
      }
    };
  }

  return {
    mapValue: {
      fields: Object.fromEntries(
        Object.entries(value)
          .filter(([_, entryValue]) => entryValue !== undefined)
          .map(([key, entryValue]) => [key, toFirestoreValue(entryValue)])
      )
    }
  };
}

export function fromFirestoreValue(value?: FirestoreValue): FirestorePrimitive {
  if (!value) {
    return null;
  }

  if ("stringValue" in value && value.stringValue !== undefined) {
    return value.stringValue;
  }

  if ("integerValue" in value && value.integerValue !== undefined) {
    return Number(value.integerValue);
  }

  if ("doubleValue" in value && value.doubleValue !== undefined) {
    return value.doubleValue;
  }

  if ("booleanValue" in value && value.booleanValue !== undefined) {
    return value.booleanValue;
  }

  if ("timestampValue" in value && value.timestampValue !== undefined) {
    return value.timestampValue;
  }

  if ("nullValue" in value) {
    return null;
  }

  if ("arrayValue" in value) {
    return (value.arrayValue?.values ?? []).map((entry) => fromFirestoreValue(entry));
  }

  if ("mapValue" in value) {
    return Object.fromEntries(
      Object.entries(value.mapValue?.fields ?? {}).map(([key, entry]) => [key, fromFirestoreValue(entry)])
    );
  }

  return null;
}

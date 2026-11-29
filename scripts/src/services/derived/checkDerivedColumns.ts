import type { DerivedColumnEntry } from "#src/models/derived/DerivedColumnEntry";

import { getDerivedColumnKey } from "#src/services/derived/getDerivedColumnKey";
import { isDeepStrictEqual } from "node:util";

// Names every difference between the committed set and a fresh generation, so a set edited by hand, or left behind by a
// Declaration, fails with the column it concerns
export const checkDerivedColumns = (committed: DerivedColumnEntry[], generated: DerivedColumnEntry[]): string[] => {
  const committedKeyEntryMap = new Map(committed.map((entry) => [getDerivedColumnKey(entry), entry]));
  const generatedKeyEntryMap = new Map(generated.map((entry) => [getDerivedColumnKey(entry), entry]));
  const missing = generated
    .filter((entry) => !committedKeyEntryMap.has(getDerivedColumnKey(entry)))
    .map((entry) => `${entry.table}.${entry.name} is not in the committed set`);
  const undeclared = committed
    .filter((entry) => !generatedKeyEntryMap.has(getDerivedColumnKey(entry)))
    .map((entry) => `${entry.table}.${entry.name} is declared by no column`);
  const differing = generated
    .filter((entry) => {
      const committedEntry = committedKeyEntryMap.get(getDerivedColumnKey(entry));
      return committedEntry !== undefined && !isDeepStrictEqual(committedEntry, entry);
    })
    .map((entry) => `${entry.table}.${entry.name} differs from its declaration`);

  return [...missing, ...undeclared, ...differing];
};

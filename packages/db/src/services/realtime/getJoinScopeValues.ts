import type { ReadSetJoin } from "#src/models/realtime/ReadSetJoin";
import type { ScopeValue } from "#src/models/realtime/ScopeValue";

import { checkIsPreservingJoin } from "#src/services/realtime/checkIsPreservingJoin";
import { getOccurrenceKey } from "#src/services/realtime/getOccurrenceKey";
import { getSideScopeValues } from "#src/services/realtime/getSideScopeValues";
import { getOrCreate } from "@esposter/shared";

// The scope values the rows a read returned name for each table occurrence that a preserving join keeps.
// Only an occurrence in `namable` is named this way. A side's value is the one its partner key holds in each row.
// A row holding another value is not named by that side
export const getJoinScopeValues = (
  joins: ReadSetJoin[],
  rows: unknown[],
  namable: Set<string>,
): Map<string, ScopeValue[]> => {
  const occurrenceScopeValuesMap = new Map<string, ScopeValue[]>();
  for (const join of joins)
    for (const side of ["left", "right"] as const) {
      const named = side === "left" ? join.left : join.right;
      const partner = side === "left" ? join.right : join.left;
      const key = getOccurrenceKey(named);
      if (!checkIsPreservingJoin(join, side) || !namable.has(key)) continue;
      getOrCreate(occurrenceScopeValuesMap, key, () => []).push(...getSideScopeValues(named, partner, rows));
    }
  return occurrenceScopeValuesMap;
};

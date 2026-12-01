import type { ReadSet } from "#src/models/realtime/ReadSet";

import { FilterSite } from "#src/models/realtime/FilterSite";
import { JoinKind } from "#src/models/realtime/JoinKind";
import { getOccurrenceKey } from "#src/services/realtime/getOccurrenceKey";

// The table occurrences a left join may name by the rows it returns. An occurrence is named by no equality of its own,
// And is neither tested by a filter nor referenced by an inner join's condition: an inner join drops the rows no match
// Reaches, and a filter removes rows
export const getNamableOccurrences = (readSet: ReadSet): Set<string> => {
  const keys = readSet.occurrences.map((occurrence) => getOccurrenceKey(occurrence));
  const scopedKeys = new Set(
    readSet.occurrences.filter(({ isScoped }) => isScoped).map((occurrence) => getOccurrenceKey(occurrence)),
  );
  const blockedKeys = new Set([
    ...readSet.filters
      .filter(({ filterSite }) => filterSite !== FilterSite.LeftJoinOn)
      .map((filter) => getOccurrenceKey(filter)),
    ...readSet.joins
      .filter(({ joinKind }) => joinKind === JoinKind.Inner)
      .flatMap(({ left, right }) => [getOccurrenceKey(left), getOccurrenceKey(right)]),
  ]);
  return new Set(keys.filter((key) => !scopedKeys.has(key) && !blockedKeys.has(key)));
};

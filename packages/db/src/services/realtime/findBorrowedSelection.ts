import type { ReadEquality } from "#src/models/realtime/ReadEquality";
import type { ReadSelection } from "#src/models/realtime/ReadSelection";
import type { ReadSetKey } from "#src/models/realtime/ReadSetKey";

import { SELECT_LEVEL } from "#src/services/realtime/constants";
import { getEquatedKeyIds } from "#src/services/realtime/getEquatedKeyIds";
import { getKeyId } from "#src/services/realtime/getKeyId";
import { getOccurrenceKey } from "#src/services/realtime/getOccurrenceKey";

// The same column of another top-level occurrence, which names the side when an equality chain pairs the two and no
// Left join null-fills that occurrence: its value is then in every row the read returns, where the side's own value is
// Absent for the rows its left join leaves unmatched. An occurrence no equality chain reaches holds a value of its own,
// So it names nothing. The chain may not run through a null-filled occurrence either, so a candidate is equal to the
// Side in every row
export const findBorrowedSelection = (
  key: ReadSetKey,
  selections: ReadSelection[],
  nullFilledKeys: Set<string>,
  equalities: ReadEquality[],
) => {
  const equatedIds = getEquatedKeyIds(key, equalities, nullFilledKeys);
  return selections.find(
    (candidate) =>
      candidate.table === key.table &&
      candidate.column === key.column &&
      equatedIds.has(getKeyId({ ...candidate, level: SELECT_LEVEL })) &&
      !nullFilledKeys.has(getOccurrenceKey({ ...candidate, level: SELECT_LEVEL })),
  );
};

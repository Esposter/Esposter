import type { ReadEquality } from "#src/models/realtime/ReadEquality";
import type { ReadSetKey } from "#src/models/realtime/ReadSetKey";

import { getKeyId } from "#src/services/realtime/getKeyId";
import { getOccurrenceKey } from "#src/services/realtime/getOccurrenceKey";

// The keys an equality chain connects to a key, by identity: the key's equalities, and theirs in turn. The chain stops
// At a null-filled occurrence, since its equalities hold only in the rows it is matched in, so a key past it is not
// Equal to the key in every row. The key itself may be null-filled: its equalities hold wherever it has a value, which
// Is all a name needs
export const getEquatedKeyIds = (key: ReadSetKey, equalities: ReadEquality[], nullFilledKeys: Set<string>) => {
  const equatedIds = new Set([getKeyId(key)]);
  for (let grown = true; grown;) {
    grown = false;
    for (const { left, right } of equalities) {
      const leftId = getKeyId(left);
      const rightId = getKeyId(right);
      if (equatedIds.has(leftId) === equatedIds.has(rightId)) continue;
      const reached = equatedIds.has(leftId) ? right : left;
      if (nullFilledKeys.has(getOccurrenceKey(reached))) continue;
      equatedIds.add(leftId).add(rightId);
      grown = true;
    }
  }

  return equatedIds;
};

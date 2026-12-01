import type { Declaration } from "#src/models/realtime/Declaration";
import type { ReadEquality } from "#src/models/realtime/ReadEquality";
import type { ReadSetKey } from "#src/models/realtime/ReadSetKey";
import type { ReadSetLevel } from "#src/models/realtime/ReadSetLevel";

import { SELECT_LEVEL } from "#src/services/realtime/constants";

// A nested statement's key on an occurrence only the top level declares is a correlated reference: the outer row's
// Value of that occurrence, so the key is equal to the top level's key of it
export const getCorrelatedEqualities = (
  keys: ReadSetKey[],
  declared: Declaration[],
  topLevel: ReadSetLevel,
): ReadEquality[] =>
  keys.flatMap((key) => {
    const declarations = declared.filter(
      ({ occurrence, table }) => occurrence === key.occurrence && table === key.table,
    );
    return key.level !== SELECT_LEVEL && declarations.length === 1 && declarations[0]?.level === topLevel
      ? [{ left: key, right: { ...key, level: SELECT_LEVEL } }]
      : [];
  });

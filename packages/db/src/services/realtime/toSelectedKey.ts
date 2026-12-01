import type { ReadEquality } from "#src/models/realtime/ReadEquality";
import type { ReadSelection } from "#src/models/realtime/ReadSelection";
import type { ReadSetKey } from "#src/models/realtime/ReadSetKey";

import { findBorrowedSelection } from "#src/services/realtime/findBorrowedSelection";
import { findOwnSelection } from "#src/services/realtime/findOwnSelection";

// The name a join side's value is returned under: its own selection, else a borrowed one
export const toSelectedKey = (
  key: ReadSetKey,
  selections: ReadSelection[],
  nullFilledKeys: Set<string>,
  equalities: ReadEquality[],
): ReadSetKey => {
  const selection =
    findOwnSelection(key, selections) ?? findBorrowedSelection(key, selections, nullFilledKeys, equalities);
  return selection ? { ...key, selectedAs: selection.selectedAs } : key;
};

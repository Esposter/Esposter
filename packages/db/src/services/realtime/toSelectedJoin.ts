import type { ReadEquality } from "#src/models/realtime/ReadEquality";
import type { ReadSelection } from "#src/models/realtime/ReadSelection";
import type { ReadSetJoin } from "#src/models/realtime/ReadSetJoin";

import { JoinKind } from "#src/models/realtime/JoinKind";
import { findOwnSelection } from "#src/services/realtime/findOwnSelection";
import { toSelectedKey } from "#src/services/realtime/toSelectedKey";

// A subquery's selected column holds the outer column's value in every row the outer read returns, since the two are
// Compared for equality, so it takes the name of the outer column's own selection, and no borrowed one
export const toSelectedJoin = (
  join: ReadSetJoin,
  selections: ReadSelection[],
  nullFilledKeys: Set<string>,
  equalities: ReadEquality[],
): ReadSetJoin => {
  const left = toSelectedKey(join.left, selections, nullFilledKeys, equalities);
  if (join.joinKind !== JoinKind.Subquery)
    return { ...join, left, right: toSelectedKey(join.right, selections, nullFilledKeys, equalities) };
  const outer = findOwnSelection(join.left, selections);
  return outer === undefined
    ? { ...join, left }
    : { ...join, left, right: { ...join.right, selectedAs: outer.selectedAs } };
};

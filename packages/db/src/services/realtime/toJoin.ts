import type { ReadColumn } from "#src/models/realtime/ReadColumn";
import type { ReadContext } from "#src/models/realtime/ReadContext";
import type { ReadSetJoin } from "#src/models/realtime/ReadSetJoin";

import { JoinKind } from "#src/models/realtime/JoinKind";
import { getLevelIndex } from "#src/services/realtime/getLevelIndex";
import { getNullFilled } from "#src/services/realtime/getNullFilled";
import { toKey } from "#src/services/realtime/toKey";

export const toJoin = (
  left: ReadColumn,
  right: ReadColumn,
  context: ReadContext,
  { isSubquery }: { isSubquery: boolean },
): ReadSetJoin => {
  const leftKey = toKey(left, getLevelIndex(context));
  // A subquery's selected column is read in the subquery's own level, which the walk has not opened yet: -1 is the
  // Level no declared occurrence holds, so that side is never named by its rows
  if (isSubquery) return { joinKind: JoinKind.Subquery, left: leftKey, right: toKey(right, -1) };
  const rightKey = toKey(right, getLevelIndex(context));
  const nullFilled = context.join?.isLeft ? getNullFilled(left, right, context.join.relation) : undefined;
  return nullFilled === undefined
    ? { joinKind: JoinKind.Inner, left: leftKey, right: rightKey }
    : { joinKind: JoinKind.Left, left: leftKey, nullFilled, right: rightKey };
};

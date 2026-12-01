import type { ReadColumn } from "#src/models/realtime/ReadColumn";

import { JoinSide } from "#src/models/realtime/JoinSide";

// A left join null-fills the side that reads its joined relation, when only that side does. Neither side, or both, is
// No left join's null-filled side, so the join is read as an inner one
export const getNullFilled = (left: ReadColumn, right: ReadColumn, relation: string): JoinSide | undefined => {
  const isLeftJoined = left.relation === relation;
  if (isLeftJoined === (right.relation === relation)) return undefined;
  return isLeftJoined ? JoinSide.Left : JoinSide.Right;
};

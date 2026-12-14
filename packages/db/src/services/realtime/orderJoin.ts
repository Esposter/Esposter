import type { ReadSetJoin } from "#src/models/realtime/ReadSetJoin";

import { JoinSide } from "#src/models/realtime/JoinSide";
import { toColumnSerial } from "#src/services/realtime/toColumnSerial";

// A join is one fact whichever side a statement reads first, so its sides are ordered by their columns. A left join's
// Null-filled side moves with its column
export const orderJoin = (join: ReadSetJoin): ReadSetJoin => {
  if (toColumnSerial(join.left) <= toColumnSerial(join.right)) return join;
  const flipped: ReadSetJoin = { joinKind: join.joinKind, left: join.right, right: join.left };
  if (join.nullFilled === undefined) return flipped;
  return { ...flipped, nullFilled: join.nullFilled === JoinSide.Left ? JoinSide.Right : JoinSide.Left };
};

import type { JoinSide } from "#src/models/realtime/JoinSide";
import type { ReadSetJoin } from "#src/models/realtime/ReadSetJoin";

import { JoinKind } from "#src/models/realtime/JoinKind";

// A join keeps the partner's rows whatever the named side holds, when the side is the one a left join null-fills.
// The partner's rows are in the read whether or not the named side has a row for their value.
// An `in` over the table itself keeps its subquery's rows too, since each value it names is held by an outer row
export const checkIsPreservingJoin = (join: ReadSetJoin, side: JoinSide): boolean =>
  join.joinKind === JoinKind.Left
    ? join.nullFilled === side
    : join.joinKind === JoinKind.Subquery && join.left.table === join.right.table;

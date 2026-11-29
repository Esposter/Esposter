import type { JoinKind } from "#src/models/realtime/JoinKind";
import type { JoinSide } from "#src/models/realtime/JoinSide";
import type { ReadSetKey } from "#src/models/realtime/ReadSetKey";

// A join's kind, and for a left join the side it null-fills: the side a row of the other side may come without a match
export interface ReadSetJoin {
  joinKind: JoinKind;
  left: ReadSetKey;
  nullFilled?: JoinSide;
  right: ReadSetKey;
}

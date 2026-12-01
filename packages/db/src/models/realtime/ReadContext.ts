import type { Declaration } from "#src/models/realtime/Declaration";
import type { DerivedSubquery } from "#src/models/realtime/DerivedSubquery";
import type { JoinContext } from "#src/models/realtime/JoinContext";
import type { ReadEquality } from "#src/models/realtime/ReadEquality";
import type { ReadSet } from "#src/models/realtime/ReadSet";
import type { ReadSetLevel } from "#src/models/realtime/ReadSetLevel";
import type { ScopedKey } from "#src/models/realtime/ScopedKey";

export interface ReadContext {
  // Every table occurrence the statement declares, and each one an equality scopes
  declared: Declaration[];
  derived: Map<string, DerivedSubquery>;
  // Every pair of keys the walk finds equal, which a join side may borrow a selected value through
  equalities: ReadEquality[];
  // Whether the chunks walked are a WHERE or HAVING condition, which removes the rows it does not hold
  isCondition: boolean;
  // Whether the chunks walked are a branch of an `or`. A row another branch holds is not this branch's value, so a
  // Condition in it filters its table, as one under a `not` does
  isInOr: boolean;
  // Whether the chunks walked sit under a `not`, so a condition in them removes the rows it holds, and filters its
  // Table
  isNegated: boolean;
  join?: JoinContext | undefined;
  level: ReadSetLevel;
  // The keys of the table occurrences a left join null-fills, at every level
  nullFilledKeys: Set<string>;
  readSet: ReadSet;
  scopedKeys: ScopedKey[];
}

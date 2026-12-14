import type { ReadSet } from "#src/models/realtime/ReadSet";
import type { RecordedStatement } from "#src/models/realtime/RecordedStatement";

import { computeStatementReadSet } from "#src/services/realtime/computeStatementReadSet";
import { getShiftedReadSet } from "#src/services/realtime/getShiftedReadSet";
import { orderJoin } from "#src/services/realtime/orderJoin";
import { toFilterSerial } from "#src/services/realtime/toFilterSerial";
import { toJoinSerial } from "#src/services/realtime/toJoinSerial";
import { toScopeSerial } from "#src/services/realtime/toScopeSerial";
import { uniqueSorted } from "#src/services/realtime/uniqueSorted";

export const computeReadSet = (statements: RecordedStatement[]): ReadSet => {
  let offset = 0;
  const readSets = statements.map(({ statement }) => {
    const readSet = getShiftedReadSet(computeStatementReadSet(statement), offset);
    offset += readSet.levels.length;
    return readSet;
  });
  return {
    filters: uniqueSorted(
      readSets.flatMap((readSet) => readSet.filters),
      toFilterSerial,
    ),
    joins: uniqueSorted(
      readSets.flatMap((readSet) => readSet.joins).map((join) => orderJoin(join)),
      toJoinSerial,
    ),
    levels: readSets.flatMap((readSet) => readSet.levels),
    occurrences: readSets.flatMap((readSet) => readSet.occurrences),
    scopes: uniqueSorted(
      readSets.flatMap((readSet) => readSet.scopes),
      toScopeSerial,
    ),
    tables: uniqueSorted(
      readSets.flatMap((readSet) => readSet.tables),
      (table) => table,
    ),
  };
};

import type { ReadColumn } from "#src/models/realtime/ReadColumn";
import type { ReadContext } from "#src/models/realtime/ReadContext";

import { JoinKind } from "#src/models/realtime/JoinKind";
import { JoinSide } from "#src/models/realtime/JoinSide";
import { addFilters } from "#src/services/realtime/addFilters";
import { addNullFilled } from "#src/services/realtime/addNullFilled";
import { getScopeOf } from "#src/services/realtime/getScopeOf";
import { toJoin } from "#src/services/realtime/toJoin";

// A join is a fact when one of its columns is a scope column: the other side's rows are named by its values. A pair of
// Columns with no scope column between them is no join the topics name, so each of its columns filters its table
export const addJoins = (
  left: ReadColumn[],
  right: ReadColumn[],
  context: ReadContext,
  { isSubquery }: { isSubquery: boolean },
) => {
  for (const leftColumn of left)
    for (const rightColumn of right) {
      if (!getScopeOf(leftColumn).isScope && !getScopeOf(rightColumn).isScope) {
        addFilters([leftColumn, rightColumn], context);
        continue;
      }

      const join = toJoin(leftColumn, rightColumn, context, { isSubquery });
      context.readSet.joins.push(join);
      // A subquery's selected column is read in the level its nested statement opens next, the level the walk has not
      // Opened yet
      const equated = isSubquery ? { ...join.right, level: context.readSet.levels.length } : join.right;
      context.equalities.push({ left: join.left, right: equated });
      if (join.joinKind === JoinKind.Left)
        addNullFilled(join.nullFilled === JoinSide.Left ? leftColumn : rightColumn, context);
    }
};

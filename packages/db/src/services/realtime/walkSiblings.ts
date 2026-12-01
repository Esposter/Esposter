import type { ReadContext } from "#src/models/realtime/ReadContext";

import { addCondition } from "#src/services/realtime/addCondition";
import { checkIsOrSeparator } from "#src/services/realtime/checkIsOrSeparator";
import { computeJoinContexts } from "#src/services/realtime/computeJoinContexts";
import { computeNegatedAt } from "#src/services/realtime/computeNegatedAt";
import { declareOccurrence } from "#src/services/realtime/declareOccurrence";
import { getClauseCondition } from "#src/services/realtime/getClauseCondition";
import { getReferenceAt } from "#src/services/realtime/getReferenceAt";
import { scanChunks } from "#src/services/realtime/scanChunks";
import { walkChunk } from "#src/services/realtime/walkChunk";
import { getTableName, is, StringChunk } from "drizzle-orm";

export const walkSiblings = (chunks: unknown[], parent: ReadContext, scan = scanChunks(chunks)) => {
  const context: ReadContext = {
    ...parent,
    isInOr: parent.isInOr || chunks.some((chunk) => checkIsOrSeparator(chunk)),
  };
  const { declarations, depths } = scan;
  const negatedAt = computeNegatedAt(chunks, depths);
  const joins = computeJoinContexts(chunks);
  for (const declaration of declarations)
    declareOccurrence(context, declaration.alias, getTableName(declaration.table));
  let isCondition = context.isCondition;
  let index = 0;
  while (index < chunks.length) {
    const reference = getReferenceAt(chunks, index, declarations, context);
    const isNegated = context.isNegated || (negatedAt[index] ?? false);
    if (reference) {
      const consumed = addCondition(chunks, index + reference.length, reference, declarations, {
        ...context,
        isCondition,
        isNegated,
      });
      index += reference.length + consumed;
    } else {
      const chunk = chunks[index];
      const clause = is(chunk, StringChunk) ? getClauseCondition(chunk.value) : undefined;
      if (clause !== undefined) isCondition = clause;
      const join = joins.get(index);
      walkChunk(chunk, { ...context, isCondition, isNegated, ...(join ? { join } : {}) }, walkSiblings);
      index += 1;
    }
  }
};

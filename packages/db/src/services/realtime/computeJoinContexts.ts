import type { JoinContext } from "#src/models/realtime/JoinContext";

import { JOIN_KINDS } from "#src/services/realtime/constants";
import { getJoinRelation } from "#src/services/realtime/getJoinRelation";
import { is, StringChunk } from "drizzle-orm";

// A join is written as its kind, ` join `, the relation it joins and its ON condition, the chunk after the relation.
// The ON condition is walked as the join it is, so its conditions name the join's kind and relation
export const computeJoinContexts = (chunks: unknown[]): Map<number, JoinContext> =>
  new Map(
    chunks.flatMap((chunk, index): [number, JoinContext][] => {
      const kind = is(chunk, StringChunk) ? chunk.value.trim().toLowerCase() : undefined;
      const word = chunks[index + 1];
      const relation = getJoinRelation(chunks[index + 2]);
      return kind !== undefined &&
        JOIN_KINDS.has(kind) &&
        is(word, StringChunk) &&
        word.value.trim().toLowerCase() === "join" &&
        relation !== undefined
        ? [[index + 3, { isLeft: kind === "left", relation }]]
        : [];
    }),
  );

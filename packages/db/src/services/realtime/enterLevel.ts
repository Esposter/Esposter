import type { ReadContext } from "#src/models/realtime/ReadContext";
import type { ReadSetLevel } from "#src/models/realtime/ReadSetLevel";

// A statement nested in another is a level of its own, whose tables and equalities are read apart from the statement
// That holds it, so an equality in the nested statement does not name its table for the outer one
export const enterLevel = (context: ReadContext): ReadContext => {
  const level: ReadSetLevel = { tables: [] };
  context.readSet.levels.push(level);
  return { ...context, isCondition: false, join: undefined, level };
};

import type { ReadContext } from "#src/models/realtime/ReadContext";

// The statement level a column is read in, numbered in the order the walk opens the statement's levels
export const getLevelIndex = ({ level, readSet }: ReadContext) => readSet.levels.indexOf(level);

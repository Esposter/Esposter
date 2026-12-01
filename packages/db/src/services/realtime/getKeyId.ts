import type { ReadSetKey } from "#src/models/realtime/ReadSetKey";

// The identity of one column of one occurrence at one level, which an equality and a selection are matched by
export const getKeyId = ({ column, level, occurrence, table }: ReadSetKey) =>
  JSON.stringify([table, column, occurrence, level]);

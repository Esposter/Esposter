import type { ReadSetKey } from "#src/models/realtime/ReadSetKey";

export const toSideSerial = ({ column, level, occurrence, selectedAs, table }: ReadSetKey) =>
  `${level}:${occurrence}:${table}.${column}${selectedAs === undefined ? "" : `@${selectedAs}`}`;

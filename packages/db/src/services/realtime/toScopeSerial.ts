import type { ReadSetScope } from "#src/models/realtime/ReadSetScope";

export const toScopeSerial = ({ column, isSecret, table, value }: ReadSetScope) =>
  `${table}.${column}=${JSON.stringify(value)}${isSecret ? "#secret" : ""}`;

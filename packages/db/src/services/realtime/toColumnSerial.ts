import type { ReadSetColumn } from "#src/models/realtime/ReadSetColumn";

export const toColumnSerial = ({ column, table }: ReadSetColumn) => `${table}.${column}`;

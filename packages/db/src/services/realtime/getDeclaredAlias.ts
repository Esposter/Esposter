import { getBaseTable } from "#src/services/realtime/getBaseTable";
import { getNameValue } from "#src/services/realtime/getNameValue";
import { tableMap } from "#src/services/realtime/tableMap";
import { is, StringChunk, Table } from "drizzle-orm";

// The alias a table is given in a statement's text, such as `"table" as "alias"`, which is three chunks
export const getDeclaredAlias = (chunks: unknown[], index: number): { alias: string; table: Table } | undefined => {
  const source = chunks[index];
  const connector = chunks[index + 1];
  const alias = getNameValue(chunks[index + 2]);
  if (alias === undefined || !is(connector, StringChunk) || connector.value.trim().toLowerCase() !== "as")
    return undefined;
  const name = getNameValue(source);
  if (name !== undefined) {
    const table = tableMap.get(name);
    return table ? { alias, table } : undefined;
  }

  return is(source, Table) ? { alias, table: getBaseTable(source) } : undefined;
};

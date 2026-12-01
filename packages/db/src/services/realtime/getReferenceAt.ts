import type { AliasDeclaration } from "#src/models/realtime/AliasDeclaration";
import type { ReadContext } from "#src/models/realtime/ReadContext";
import type { ReadReference } from "#src/models/realtime/ReadReference";

import { addDerivedEqualities } from "#src/services/realtime/addDerivedEqualities";
import { getNamedColumns } from "#src/services/realtime/getNamedColumns";
import { getNameValue } from "#src/services/realtime/getNameValue";
import { resolveAlias } from "#src/services/realtime/resolveAlias";
import { toReadColumns } from "#src/services/realtime/toReadColumns";
import { Column, getColumnTable, getOriginalColumnFromAlias, getTableName, is, StringChunk } from "drizzle-orm";

// A column a chunk reads: a column object, or an alias and a column name written as text, such as `"alias"."column"`
export const getReferenceAt = (
  chunks: unknown[],
  index: number,
  declarations: AliasDeclaration[],
  context: ReadContext,
) => {
  const chunk = chunks[index];
  let reference: ReadReference | undefined;
  if (is(chunk, Column)) {
    const relation = getTableName(getColumnTable(chunk));
    const columns = toReadColumns(chunk, context.derived).map((readColumn) => ({ ...readColumn, relation }));
    addDerivedEqualities(chunk, columns, context);
    reference = {
      columns,
      isThroughSubquery: context.derived.has(getTableName(getColumnTable(getOriginalColumnFromAlias(chunk)))),
      length: 1,
    };
  } else {
    const alias = getNameValue(chunk);
    const dot = chunks[index + 1];
    const name = getNameValue(chunks[index + 2]);
    if (alias !== undefined && is(dot, StringChunk) && dot.value === "." && name !== undefined) {
      const table = resolveAlias(alias, index, declarations);
      const columns = table ? getNamedColumns(table, name) : [];
      reference = {
        columns: columns.map((readColumn) => ({ ...readColumn, occurrence: alias, relation: alias })),
        isThroughSubquery: false,
        length: 3,
      };
    }
  }

  return reference;
};

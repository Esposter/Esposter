import type { ChunkScan } from "#src/models/realtime/ChunkScan";
import type { ReadSelection } from "#src/models/realtime/ReadSelection";
import type { SQLWrapper } from "drizzle-orm";

import { getRelationalSelections } from "#src/services/realtime/getRelationalSelections";
import { getRelationalTable } from "#src/services/realtime/getRelationalTable";
import { getSelectedFields } from "#src/services/realtime/getSelectedFields";
import { toSelections } from "#src/services/realtime/toSelections";
import { Column, is } from "drizzle-orm";

export const getSelections = (statement: SQLWrapper, scan: ChunkScan): ReadSelection[] => {
  const fields = getSelectedFields(statement);
  if (Object.keys(fields).length > 0)
    return Object.entries(fields).flatMap(([selectedAs, field]) =>
      is(field, Column) ? toSelections(field, selectedAs) : [],
    );
  const table = getRelationalTable(statement);
  return table ? getRelationalSelections(statement, table, scan) : [];
};

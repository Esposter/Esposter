import type { ReadColumn } from "#src/models/realtime/ReadColumn";

import { getTableScope } from "@esposter/db-schema";

// A secret column is one of the scope's columns, so the columns list alone says which columns are scope columns
export const getScopeOf = ({ key, owner }: ReadColumn) => {
  const scope = getTableScope(owner);
  return { isScope: scope?.columns.includes(key) === true, isSecret: scope?.secretColumns?.includes(key) === true };
};

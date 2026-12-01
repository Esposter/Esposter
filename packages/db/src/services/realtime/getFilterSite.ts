import type { JoinContext } from "#src/models/realtime/JoinContext";
import type { ReadColumn } from "#src/models/realtime/ReadColumn";

import { FilterSite } from "#src/models/realtime/FilterSite";

// The clause a condition on a column sits in: the ON clause of a left join on the table that join brings, another ON
// Clause, or the WHERE clause, where no join context is set
export const getFilterSite = (readColumn: ReadColumn, join: JoinContext | undefined): FilterSite => {
  if (!join) return FilterSite.Where;
  return join.isLeft && readColumn.relation === join.relation ? FilterSite.LeftJoinOn : FilterSite.JoinOn;
};

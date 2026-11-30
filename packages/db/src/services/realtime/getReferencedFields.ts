import type { ReferencingColumn } from "#src/models/realtime/ReferencingColumn";

import { getRemovedKeyName } from "#src/services/realtime/getRemovedKeyName";

// The referenced columns a subquery selects, each under the name its position takes
export const getReferencedFields = (columns: ReferencingColumn[]) =>
  Object.fromEntries(columns.map(({ referencedColumn }, index) => [getRemovedKeyName(index), referencedColumn]));

import type { ReferencingColumn } from "#src/models/realtime/ReferencingColumn";

export const getParentColumns = (columns: ReferencingColumn[]) =>
  columns.map(({ referencedColumn }) => referencedColumn);

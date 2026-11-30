import type { ReferencingColumn } from "#src/models/realtime/ReferencingColumn";

export const getChildColumns = (columns: ReferencingColumn[]) => columns.map(({ childColumn }) => childColumn);

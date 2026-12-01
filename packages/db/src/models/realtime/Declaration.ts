import type { ReadSetLevel } from "#src/models/realtime/ReadSetLevel";

// A table occurrence a level declares, and an occurrence an equality of its own scopes at a level
export interface Declaration {
  level: ReadSetLevel;
  occurrence: string;
  table: string;
}

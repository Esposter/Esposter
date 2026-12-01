import type { ReadSetKey } from "#src/models/realtime/ReadSetKey";

// A column a subquery selects, by the name the outer read references it by, and the key of the source column it holds,
// Read in the subquery's own level
export interface DerivedSource {
  key: ReadSetKey;
  name: string;
}

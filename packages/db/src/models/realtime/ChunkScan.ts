import type { AliasDeclaration } from "#src/models/realtime/AliasDeclaration";

// The depth in front of each chunk of one flat chunk array, and the alias declarations in it. Computed once per array:
// The walk reads them, and a relational query's root alias reads the statement's top level
export interface ChunkScan {
  declarations: AliasDeclaration[];
  depths: number[];
}

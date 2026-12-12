import type { WorldScreenProps } from "#src/models/world/WorldScreenProps";
import type { WorldTables } from "#src/models/world/WorldTables";

// The game's tables with the words they are named in, and the base URL and language those words are read from. The
// Session root fills the tables store with all of them before any other store starts
export interface WorldStaticTables
  extends WorldTables, Pick<WorldScreenProps, "gameDataBaseUrl" | "gameText" | "language"> {}

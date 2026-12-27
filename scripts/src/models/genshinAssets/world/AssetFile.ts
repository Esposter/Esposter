import type { CabEntry } from "#src/models/recreation/animeStudio/CabEntry";

// Where one serialized file (a CAB) of the game's blocks stands: the block holding it, and its offset there
export type AssetFile = Pick<CabEntry, "block" | "offset">;

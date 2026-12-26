import { DATA_ROOT } from "@esposter/shared-node/cache";
import { join } from "node:path";

// The game's map of the open world is squares of this side, a metre to a pixel, each named by its row and its column in
// The game's own x and z: found by laying the squares over our ground, where no other side or shift agrees as well
export const MAP_PICTURE_TILE_SIZE = 1024;
// The slope a cliff's colour begins at and is whole at, in metres risen a metre
export const CLIFF_SLOPE_START = 0.55;
export const CLIFF_SLOPE_END = 1.1;
// Where each region's picture is drawn to and published from: a working copy beside the machine's other data
export const RELIEF_FOLDER = "genshin-relief";
export const RELIEF_DIRECTORY: string = join(DATA_ROOT, RELIEF_FOLDER);

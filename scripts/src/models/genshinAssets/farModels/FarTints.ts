import type { Vector } from "#src/models/shared/Vector";

// What the game's far models draw a tile of paint in, over what its material alone paints: for each part they show, by
// The part and the tile's name, and for each tile enough of those parts wear, which any other part wearing it takes
export interface FarTints {
  partTints: Readonly<Record<string, Readonly<Record<string, Vector>>>>;
  tileTints: Readonly<Record<string, Vector>>;
}

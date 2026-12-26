import type { AssetPlacement } from "#src/models/genshinAssets/shared/AssetPlacement";
import type { SceneLayout } from "genshin-engine";

// What a render draws of a component's exports: each part at its finest exported level where it stands, in the game's
// Own axes, its materials by name, and each material's values and textures, named by the files the export holds
export interface DrawnScene extends Pick<SceneLayout, "materials"> {
  placements: AssetPlacement[];
}

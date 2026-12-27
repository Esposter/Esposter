import type { HullPlacement } from "#src/models/genshinAssets/fit/HullPlacement";
import type { SceneLayout } from "genshin-engine";

import { roundPlacement } from "#src/services/genshinAssets/fit/roundPlacement";

// The witness placements whose mesh the check keeps, each the hull of that mesh placed where the witness draws it
export const toHullPlacements = (
  placements: SceneLayout["placements"],
  checkIsHullMesh: (mesh: string) => boolean,
): HullPlacement[] =>
  placements
    .filter(({ mesh }) => checkIsHullMesh(mesh))
    .map(({ mesh, ...placement }) => ({ hull: mesh, ...roundPlacement(placement) }));

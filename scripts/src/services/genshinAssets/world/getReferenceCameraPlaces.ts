import type { DerivedAssetComponent } from "#src/models/genshinAssets/shared/DerivedAssetComponent";
import type { GroundPoint } from "genshin-engine";

import { toCapitalWorldPlace } from "#src/services/genshinAssets/world/toCapitalWorldPlace";
import { getReferenceCameraPose } from "#src/services/genshinParity/passes/getReferenceCameraPose";
import { ParityReferenceMap } from "#src/services/genshinParity/shared/ParityReferenceMap";

// Where the camera of each reference of a component stands, in the game's axes, a reference that records none left out
export const getReferenceCameraPlaces = (
  component: DerivedAssetComponent,
  worldOrigin: readonly [number, number, number],
): GroundPoint[] =>
  Object.entries(ParityReferenceMap).flatMap(([id, reference]) => {
    const pose = reference.component === component ? getReferenceCameraPose(id) : undefined;
    if (!pose) return [];
    const [x = 0, , z = 0] = pose;
    return [toCapitalWorldPlace({ x, z }, worldOrigin)];
  });

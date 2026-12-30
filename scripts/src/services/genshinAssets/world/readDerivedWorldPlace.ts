import type { DerivedAssetComponent } from "#src/models/genshinAssets/shared/DerivedAssetComponent";
import type { GroundPieceArea } from "#src/models/genshinAssets/shared/GroundPieceArea";
import type { GroundPoint } from "genshin-engine";

import { readCapitalWorldPlace } from "#src/services/genshinAssets/world/readCapitalWorldPlace";
import { readWorldOrigin } from "#src/services/genshinAssets/world/readWorldOrigin";
import { toCapitalWorldPlace } from "#src/services/genshinAssets/world/toCapitalWorldPlace";
import { toOutlineExtent } from "#src/services/genshinAssets/world/toOutlineExtent";
import { InvalidOperationError, Operation } from "@esposter/shared";
import { checkIsRegionId } from "genshin-world/definitions";

// A derived world's place in the game's axes: its capital's (`readCapitalWorldPlace`), or for a sub-area the centre of
// Its outline's box, set round the origin the way a region's data holds it. The `subarea` is the catalogue area the
// Component names, read once by the caller
export const readDerivedWorldPlace = async (
  component: DerivedAssetComponent,
  subarea: GroundPieceArea | undefined,
): Promise<GroundPoint> => {
  if (!subarea) {
    if (!checkIsRegionId(component)) throw new InvalidOperationError(Operation.Read, component, "is no region or area");
    return readCapitalWorldPlace(component);
  }
  const { maxX, maxZ, minX, minZ } = toOutlineExtent(subarea.outline);
  const centre = { x: (minX + maxX) / 2, z: (minZ + maxZ) / 2 };
  return toCapitalWorldPlace(centre, await readWorldOrigin(component));
};

import type { DerivedAssetFit } from "#src/models/genshinAssets/fit/DerivedAssetFit";

import { fitWeaponIcons } from "#src/services/genshinAssets/fit/fitWeaponIcons";
import { fitWeaponMeshMap } from "#src/services/genshinAssets/fit/fitWeaponMeshMap";
import { fitWeaponModels } from "#src/services/genshinAssets/fit/fitWeaponModels";
import { runFits } from "#src/services/genshinAssets/fit/runFits";

// The weapons' fit: the regions their icons are drawn from, the pairing of each weapon row with its held mesh and each
// Held mesh's shape, each by the record it publishes
export const fitWeaponShapes: DerivedAssetFit = (only, options) =>
  runFits(
    [
      ["icons", fitWeaponIcons],
      ["meshMap", fitWeaponMeshMap],
      ["models", fitWeaponModels],
    ],
    only,
    options,
  );

import type { GameDataBuild } from "#src/models/shared/GameDataBuild";

import { buildFittedMapPointSlices } from "#src/services/genshinAssets/points/buildFittedMapPointSlices";
import { INTERACTIVE_MAP_TORCH_LABEL_ID } from "#src/services/genshinAssets/points/constants";
import { GameDataset, LandmarkKind } from "genshin-world/definitions";

// Each region's Kresnik's Torches, from the official map's points and the fit, as one slice of their dataset per region
export const buildKresnikTorchPlaces = (): Promise<GameDataBuild> =>
  buildFittedMapPointSlices(
    GameDataset.KresnikTorchPlaces,
    new Map([[INTERACTIVE_MAP_TORCH_LABEL_ID, LandmarkKind.KresnikTorch]]),
    "torch",
    "Kresnik's Torches",
  );

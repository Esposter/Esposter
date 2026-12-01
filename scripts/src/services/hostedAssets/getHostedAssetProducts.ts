import type { HostedAssetProduct } from "#src/models/hostedAssets/HostedAssetProduct";

import { DUNGEONS_PRODUCT } from "#src/services/dungeons/constants";
import { GAME_DATA_PRODUCT } from "#src/services/gameData/constants";
import { IMAGE_STUDIO_PRODUCT } from "#src/services/imageStudio/constants";

// Every product the hosted-assets tools cover: a product is one declaration here, and its lock is filled, verified and
// Published with the rest, so a product added later needs nothing else edited
export const getHostedAssetProducts = (): HostedAssetProduct[] => [
  GAME_DATA_PRODUCT,
  DUNGEONS_PRODUCT,
  IMAGE_STUDIO_PRODUCT,
];

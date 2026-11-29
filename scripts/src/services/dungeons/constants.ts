import type { HostedAssetProduct } from "#src/models/hostedAssets/HostedAssetProduct";

import { HostedAssetSourceKind } from "#src/models/hostedAssets/HostedAssetSourceKind";
import { StorageBucket } from "@esposter/db-schema";

// The dungeons game's lock, the one committed file that names each object the game reads, from the repository root as
// Git names it. It sits beside the folder of the game's generated key map, which is gitignored
export const DUNGEONS_LOCK_REPOSITORY_PATH = "apps/web/shared/generated/hostedAssets/dungeonsLock.json";
// The dungeons game's files as one product: its asset folder's files, stored under its scope in the shared
// Hosted bucket. The Tiled authoring files and the code beside them are unhosted, since the bundle or Tiled reads them,
// Never the game
export const DUNGEONS_PRODUCT: HostedAssetProduct = {
  bucket: StorageBucket.PublicHostedAssets,
  lockRepositoryPath: DUNGEONS_LOCK_REPOSITORY_PATH,
  name: "dungeons",
  // The top-level prefix every dungeons object's lock key starts with, which is also the product's one scope in the
  // Shared bucket
  scopes: ["dungeons"],
  source: {
    folder: "apps/web/app/assets/dungeons",
    kind: HostedAssetSourceKind.Files,
    unhostedExtensions: [".ts", ".tiled-project", ".tmx"],
  },
};

import { getHostedAssetProducts } from "#src/services/hostedAssets/getHostedAssetProducts";

// The committed lock of every declared product, from the repository root as git names it.
// The game data mirror's cache key hashes these files.
// A product declared later changes the key with no workflow edit
export const getHostedAssetLockPaths = (): string[] =>
  getHostedAssetProducts().map(({ lockRepositoryPath }) => lockRepositoryPath);

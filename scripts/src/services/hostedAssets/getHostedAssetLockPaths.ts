import { getHostedAssetProducts } from "#src/services/hostedAssets/getHostedAssetProducts";

// The committed lock of every declared product, from the repository root as git names it
export const getHostedAssetLockPaths = (): string[] =>
  getHostedAssetProducts().map(({ lockRepositoryPath }) => lockRepositoryPath);

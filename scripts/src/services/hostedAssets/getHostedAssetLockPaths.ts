import { getMirroredHostedAssetProducts } from "#src/services/hostedAssets/getMirroredHostedAssetProducts";

// The committed lock of every mirrored product, from the repository root as git names it: what the mirror's key hashes
export const getHostedAssetLockPaths = (): string[] =>
  getMirroredHostedAssetProducts().map(({ lockRepositoryPath }) => lockRepositoryPath);

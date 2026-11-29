import type { HostedAssetSourceKind } from "#src/models/hostedAssets/HostedAssetSourceKind";

// A files product's source: the repository folder its files are published from and pulled to, and the extensions of the
// Files under it that the product never publishes, since they are code the app imports or authoring sources kept in git
export interface HostedAssetFilesSource {
  folder: string;
  kind: typeof HostedAssetSourceKind.Files;
  unhostedExtensions: readonly string[];
}

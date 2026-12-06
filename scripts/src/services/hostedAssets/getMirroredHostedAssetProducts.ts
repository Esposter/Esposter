import type { HostedAssetProduct } from "#src/models/hostedAssets/HostedAssetProduct";

import { HostedAssetSourceKind } from "#src/models/hostedAssets/HostedAssetSourceKind";
import { getHostedAssetProducts } from "#src/services/hostedAssets/getHostedAssetProducts";

// The products the local mirror holds for the suites, which CI fills and caches on every changed lock. Records are data
// The code parses, so a suite reads them; files are media the browser alone loads, and may be gigabytes
export const getMirroredHostedAssetProducts = (): HostedAssetProduct[] =>
  getHostedAssetProducts().filter(({ source }) => source.kind === HostedAssetSourceKind.Records);

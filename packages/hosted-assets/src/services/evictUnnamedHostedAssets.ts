import type { HostedAssetPreloadSet } from "#src/models/HostedAssetPreloadSet";

import { evictStaleHostedAssets } from "#src/internal/services/evictStaleHostedAssets";
import { HOSTED_ASSETS_CACHE_NAME } from "#src/services/constants";
import { listHeldHostedAssetUrls } from "#src/services/listHeldHostedAssetUrls";

// Evicts the held entries under the set's scope prefixes that the set does not name, without a download first. A cache
// Left by an earlier lock holds bytes the browser counts against the room a download needs, so a page opened on the
// Current lock evicts them before it reads that room
export const evictUnnamedHostedAssets = async (preloadSet: HostedAssetPreloadSet): Promise<void> => {
  const cache = await caches.open(HOSTED_ASSETS_CACHE_NAME);
  const heldUrls = await listHeldHostedAssetUrls(cache);
  await evictStaleHostedAssets(
    cache,
    heldUrls,
    preloadSet.scopePrefixes,
    new Set(preloadSet.files.map(({ url }) => url)),
  );
};

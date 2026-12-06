import type { HostedAssetPreloadSet } from "hosted-assets";

import { HOSTED_ASSETS_CACHE_NAME, listHeldHostedAssetUrls, planHostedAssetDownload } from "hosted-assets";

// The files of a model the cache lacks, read from the cache's keys alone, so opening the page fetches nothing
export const readImageStudioPlan = async (preloadSet: HostedAssetPreloadSet) => {
  const cache = await caches.open(HOSTED_ASSETS_CACHE_NAME);
  const heldUrls = await listHeldHostedAssetUrls(cache);
  return planHostedAssetDownload(preloadSet.files, heldUrls);
};

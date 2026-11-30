import type { HostedAssetObject } from "#src/models/HostedAssetObject";
import type { HostedAssetPreloadSet } from "#src/models/HostedAssetPreloadSet";

import { getHostedAssetPath } from "#src/services/getHostedAssetPath";
import { getHostedAssetScopePath } from "#src/services/getHostedAssetScopePath";
import { getHostedAssetUrl } from "#src/services/getHostedAssetUrl";

// The preload set of a product's objects: each object's file once under its hosted url. The scope prefixes are the
// Scopes the objects sit under, so a successful preload evicts only this product's stale entries from the cache every
// Product shares
export const getHostedAssetPreloadSet = (
  origin: string,
  objects: readonly HostedAssetObject[],
): HostedAssetPreloadSet => {
  const files = objects.map((object) => ({
    bytes: object.bytes,
    path: getHostedAssetPath(object),
    url: getHostedAssetUrl(origin, object),
  }));
  return {
    files: [...new Map(files.map((file) => [file.url, file])).values()],
    scopePrefixes: [...new Set(objects.map(({ scope }) => `${origin}/${getHostedAssetScopePath(scope)}`))],
  };
};

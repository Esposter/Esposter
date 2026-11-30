import type { HostedAssetName } from "#src/models/HostedAssetName";

import { getHostedAssetScopePath } from "#src/services/getHostedAssetScopePath";

// The path an object is stored at in its bucket, and is served at under any origin: its scope, then its name. The name
// Is the sha256 of the bytes, so the same bytes always have this path and a changed file has another
export const getHostedAssetPath = ({ extension, scope, sha256 }: HostedAssetName): string =>
  `${getHostedAssetScopePath(scope)}${sha256}${extension}`;

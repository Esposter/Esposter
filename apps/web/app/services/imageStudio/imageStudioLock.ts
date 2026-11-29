import type { HostedAssetLock } from "hosted-assets";

import { hostedAssetLockSchema } from "hosted-assets";

// The lock the image-studio scope is published under. Without the generated lock file, the lock is the empty one,
// Which names no file, so the page offers no download
const imageStudioLockModules = import.meta.glob<HostedAssetLock>(
  "#shared/generated/hostedAssets/imageStudioLock.json",
  { eager: true, import: "default" },
);

export const imageStudioLock: HostedAssetLock = hostedAssetLockSchema.parse(
  Object.values(imageStudioLockModules)[0] ?? { indexes: {}, objects: {} },
);

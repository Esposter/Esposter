import type { HostedAssetProduct } from "#src/models/hostedAssets/HostedAssetProduct";

import { REPOSITORY_ROOT } from "#src/services/shared/constants";
import { join } from "node:path";

// A product's lock as a file on this machine, joined from the repository root its lock is named by in git
export const getHostedAssetLockFilePath = (product: HostedAssetProduct): string =>
  join(REPOSITORY_ROOT, product.lockRepositoryPath);

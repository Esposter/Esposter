import type { SubCommandsDef } from "citty";

import { fillHostedAssetMirror } from "#src/services/hostedAssets/fillHostedAssetMirror";
import { getHostedAssetLockFilePath } from "#src/services/hostedAssets/getHostedAssetLockFilePath";
import { getMirroredHostedAssetProducts } from "#src/services/hostedAssets/getMirroredHostedAssetProducts";
import { readHostedAssetLock } from "#src/services/hostedAssets/readHostedAssetLock";
import { CloudflareEnvironment, HostedAssetOriginMap } from "@esposter/db-schema";
import { defineCommand } from "citty";

export const fillCommand: SubCommandsDef[string] = defineCommand({
  meta: {
    description:
      "Fill the local mirror with every object each records product's lock reaches, read from the dev origin, and check each object against its name",
    name: "fill",
  },
  run: async () => {
    // Which products are filled follows from each one's declaration, so a new product needs nothing else edited.
    // A failed object throws, which fails the step, so a fill that returns has no failures
    /* oxlint-disable sequential-loops/no-await-in-loop -- Bounded concurrency: one product's fill holds a wave of
       MAX_CONCURRENT_MIRROR_DOWNLOADS downloads, so the products fill one after another, never two waves at once */
    for (const product of getMirroredHostedAssetProducts()) {
      const lock = await readHostedAssetLock(getHostedAssetLockFilePath(product));
      const count = await fillHostedAssetMirror(HostedAssetOriginMap[CloudflareEnvironment.Development], lock);
      console.log(`${product.lockRepositoryPath}: ${count} objects in the mirror, 0 failures`);
    }
    /* oxlint-enable sequential-loops/no-await-in-loop */
  },
});

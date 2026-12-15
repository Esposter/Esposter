import type { SubCommandsDef } from "citty";

import { getHostedAssetLockFilePath } from "#src/services/hostedAssets/getHostedAssetLockFilePath";
import { readHostedAssetLock } from "#src/services/hostedAssets/readHostedAssetLock";
import { readHostedAssetProduct } from "#src/services/hostedAssets/readHostedAssetProduct";
import { verifyHostedAssetProduct } from "#src/services/hostedAssets/verifyHostedAssetProduct";
import { defineCommand } from "citty";

export const verifyCommand: SubCommandsDef[string] = defineCommand({
  args: { product: { description: "The product whose lock is verified", required: true, type: "positional" } },
  meta: {
    description:
      "Fetch every object a product's lock reaches from each environment's origin, or from the repository's origin for a product held in one, anonymously, and check each hashes to its name, and that the lock on disk is the committed one",
    name: "verify",
  },
  run: async ({ args }) => {
    const product = readHostedAssetProduct(args.product);
    await verifyHostedAssetProduct(product, await readHostedAssetLock(getHostedAssetLockFilePath(product)));
  },
});

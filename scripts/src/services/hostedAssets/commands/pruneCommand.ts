import type { SubCommandsDef } from "citty";

import { pruneHostedAssetProduct } from "#src/services/hostedAssets/pruneHostedAssetProduct";
import { readHostedAssetProduct } from "#src/services/hostedAssets/readHostedAssetProduct";
import { dryRunArgs } from "#src/services/shared/dryRunArgs";
import { defineCommand } from "citty";

export const pruneCommand: SubCommandsDef[string] = defineCommand({
  args: {
    ...dryRunArgs,
    product: { description: "The product whose unnamed objects are deleted", required: true, type: "positional" },
  },
  meta: {
    description:
      "Delete each object under the product's scopes that no live lock names, from each environment's bucket, or from the Hugging Face repository a product is held in, after fetching origin, or with --dry-run, count them. A dry run reads each bucket and so needs both credentials, or the repository's token",
    name: "prune",
  },
  run: async ({ args }) => {
    console.log(await pruneHostedAssetProduct(readHostedAssetProduct(args.product), args["dry-run"]));
  },
});

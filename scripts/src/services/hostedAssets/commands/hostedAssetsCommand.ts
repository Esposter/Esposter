import type { CommandDef } from "citty";

import { pruneCommand } from "#src/services/hostedAssets/commands/pruneCommand";
import { publishCommand } from "#src/services/hostedAssets/commands/publishCommand";
import { pullCommand } from "#src/services/hostedAssets/commands/pullCommand";
import { repairCommand } from "#src/services/hostedAssets/commands/repairCommand";
import { verifyCommand } from "#src/services/hostedAssets/commands/verifyCommand";
import { defineCommand } from "citty";

// The hosted assets tool: checks, repairs and prunes a product's bucket or repository, and publishes and pulls a files
// Product's folder
export const hostedAssetsCommand: CommandDef = defineCommand({
  meta: {
    description:
      "Check, repair and prune the hosted assets every product declares, and publish and pull a files product's folder",
    name: "hosted-assets",
  },
  subCommands: {
    prune: pruneCommand,
    publish: publishCommand,
    pull: pullCommand,
    repair: repairCommand,
    verify: verifyCommand,
  },
});

import type { CommandDef } from "citty";

import { publishCommand } from "#src/services/hostedAssets/commands/publishCommand";
import { pullCommand } from "#src/services/hostedAssets/commands/pullCommand";
import { repairCommand } from "#src/services/hostedAssets/commands/repairCommand";
import { verifyCommand } from "#src/services/hostedAssets/commands/verifyCommand";
import { defineCommand } from "citty";

// The hosted assets tool: checks and repairs a product's bucket, and publishes and pulls a files product's folder
export const hostedAssetsCommand: CommandDef = defineCommand({
  meta: {
    description:
      "Check and repair the hosted assets every product declares, and publish and pull a files product's folder",
    name: "hosted-assets",
  },
  subCommands: { publish: publishCommand, pull: pullCommand, repair: repairCommand, verify: verifyCommand },
});

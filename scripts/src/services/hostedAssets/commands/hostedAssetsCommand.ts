import type { CommandDef } from "citty";

import { fillCommand } from "#src/services/hostedAssets/commands/fillCommand";
import { lockPathsCommand } from "#src/services/hostedAssets/commands/lockPathsCommand";
import { publishCommand } from "#src/services/hostedAssets/commands/publishCommand";
import { pullCommand } from "#src/services/hostedAssets/commands/pullCommand";
import { repairCommand } from "#src/services/hostedAssets/commands/repairCommand";
import { verifyCommand } from "#src/services/hostedAssets/commands/verifyCommand";
import { defineCommand } from "citty";

// The hosted assets tool: fills the local mirror of every product's lock, checks and repairs a product's bucket, and
// Publishes and pulls a files product's folder
export const hostedAssetsCommand: CommandDef = defineCommand({
  meta: {
    description:
      "Fill, check and repair the hosted assets every product declares, and publish and pull a files product's folder",
    name: "hosted-assets",
  },
  subCommands: {
    fill: fillCommand,
    "lock-paths": lockPathsCommand,
    publish: publishCommand,
    pull: pullCommand,
    repair: repairCommand,
    verify: verifyCommand,
  },
});

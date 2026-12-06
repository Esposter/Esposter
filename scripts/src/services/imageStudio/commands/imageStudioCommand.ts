import type { CommandDef } from "citty";

import { convertCommand } from "#src/services/imageStudio/commands/convertCommand";
import { runtimeCommand } from "#src/services/imageStudio/commands/runtimeCommand";
import { defineCommand } from "citty";

// Stages what the image studio publishes. `hosted-assets publish image-studio` then publishes the staged folder, which
// `hosted-assets pull image-studio --all` restores first on a machine that lacks it
export const imageStudioCommand: CommandDef = defineCommand({
  meta: { description: "Stage the image studio's model and runtime for publishing", name: "image-studio" },
  subCommands: { convert: convertCommand, runtime: runtimeCommand },
});

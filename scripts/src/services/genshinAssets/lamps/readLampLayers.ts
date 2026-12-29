import type { LampLayer } from "#src/models/genshinAssets/lamps/LampLayer";
import type { AssetFile } from "#src/models/genshinAssets/world/AssetFile";

import { LAMP_LAYERS_DEFINITION } from "#src/services/genshinAssets/lamps/lampLayersDefinition";
import { INSTALLED_BLOCKS_DIRECTORY } from "#src/services/genshinAssets/shared/constants";
import { runStudioScript } from "#src/services/genshinAssets/shared/runStudioScript";
import { parseMachineJson } from "#src/services/shared/parseMachineJson";
import { quotePowerShell } from "#src/services/shared/quotePowerShell";
import { withFinalizerAsync } from "@esposter/shared";
import { createTempDirectory } from "@esposter/shared-node/cache";
import { readFile, rm } from "node:fs/promises";
import { basename, join } from "node:path";

// A layer before what its lights point at is read
type RawLampLayer = Pick<LampLayer, "file" | "objects">;
// The layers of the files given that hold lights, read out of the installed game's blocks
export const readLampLayers = async (files: readonly AssetFile[]): Promise<RawLampLayer[]> => {
  const blockFiles = [...Map.groupBy(files, ({ block }) => block)];
  const directory = await createTempDirectory("lamp-layers-");
  const getOutput = (block: string): string => join(directory, `${basename(block, ".blk")}.json`);
  return withFinalizerAsync(
    async () => {
      await runStudioScript(
        LAMP_LAYERS_DEFINITION,
        blockFiles.map(([block, layerFiles]) => {
          const [blockPath, output] = [join(INSTALLED_BLOCKS_DIRECTORY, block), getOutput(block)];
          return `[LampLayers]::Write(${quotePowerShell(blockPath)}, @(${layerFiles.map(({ offset }) => offset).join(", ")}), ${quotePowerShell(output)})`;
        }),
      );
      const layers = await Promise.all(
        blockFiles.map(async ([block]) => parseMachineJson<RawLampLayer[]>(await readFile(getOutput(block), "utf8"))),
      );
      return layers.flat();
    },
    () => rm(directory, { force: true, recursive: true }),
  );
};

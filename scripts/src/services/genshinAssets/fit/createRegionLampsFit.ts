import type { RunFitEntry } from "#src/models/genshinAssets/fit/RunFitEntry";
import type { LampLayer } from "#src/models/genshinAssets/lamps/LampLayer";
import type { DerivedAssetComponent } from "#src/models/genshinAssets/shared/DerivedAssetComponent";

import { LAMP_LAYERS_FILE_NAME } from "#src/services/genshinAssets/lamps/constants";
import { toLayerLamps } from "#src/services/genshinAssets/lamps/toLayerLamps";
import { getComponentDirectory } from "#src/services/genshinAssets/shared/getComponentDirectory";
import { toRightHanded } from "#src/services/genshinAssets/shared/toRightHanded";
import { readWorldOrigin } from "#src/services/genshinAssets/world/readWorldOrigin";
import { parseMachineJson } from "#src/services/shared/parseMachineJson";
import { GameDataset, lampsRecordSchema } from "genshin-world/definitions";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { Vector3 } from "three";

// A region's lamps fit, published as the region's own record, `regions/<region>/lamps`: every light the game's layers
// Stand in it, each as it is set there. `lamps` or `extract` writes the layers it reads
export const createRegionLampsFit =
  (region: DerivedAssetComponent): RunFitEntry[1] =>
  async () => {
    const path = join(getComponentDirectory(region).world, LAMP_LAYERS_FILE_NAME);
    const [text, origin] = await Promise.all([readFile(path, "utf8"), readWorldOrigin(region)]);
    const layers = parseMachineJson<LampLayer[]>(text);
    const place = new Vector3(...toRightHanded(origin));
    // A record the world would refuse leaves its whole region unread, so it is refused here
    const { lamps } = lampsRecordSchema.parse({ lamps: layers.flatMap((layer) => toLayerLamps(layer, place)) });
    return {
      notes: [`${region} lamps: ${lamps.length} of ${layers.length} layers`],
      objects: { [`${GameDataset.Regions}/${region}/lamps`]: { lamps } },
    };
  };

import type { RunFitEntry } from "#src/models/genshinAssets/fit/RunFitEntry";
import type { LampLayer } from "#src/models/genshinAssets/lamps/LampLayer";
import type { DerivedAssetComponent } from "#src/models/genshinAssets/shared/DerivedAssetComponent";
import type { Lamp } from "genshin-engine";
import type { LoftsRecord } from "genshin-world";

import { readRunRecord } from "#src/services/genshinAssets/fit/readRunRecord";
import { LAMP_LAYERS_FILE_NAME } from "#src/services/genshinAssets/lamps/constants";
import { createLampShadowBaker } from "#src/services/genshinAssets/lamps/createLampShadowBaker";
import { toLayerLamps } from "#src/services/genshinAssets/lamps/toLayerLamps";
import { getComponentDirectory } from "#src/services/genshinAssets/shared/getComponentDirectory";
import { toRightHanded } from "#src/services/genshinAssets/shared/toRightHanded";
import { readWorldOrigin } from "#src/services/genshinAssets/world/readWorldOrigin";
import { parseMachineJson } from "#src/services/shared/parseMachineJson";
import { GameDataset, lampsRecordSchema } from "genshin-world/definitions";
import { toCastingLoftGeometries } from "genshin-world/worldHeight";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { Vector3 } from "three";
import { z } from "zod";

// The record's schema by the lamps it holds as the engine reads them, which its bytes are written as text from
const recordSchema: z.ZodType<{ lamps: Lamp[] }> = lampsRecordSchema;
// A region's lamps fit, published as the region's own record, `regions/<region>/lamps`: every light the game's layers
// Stand in it, each as it is set there. The shadow of each the game bakes one for is drawn from our own lofts, all but
// Those that glow, which are the lanterns and windows the lamps shine out of. `lamps` or `extract` writes the layers it
// Reads
export const createRegionLampsFit =
  (region: DerivedAssetComponent): RunFitEntry[1] =>
  async (_options, fittedObjects) => {
    const path = join(getComponentDirectory(region).world, LAMP_LAYERS_FILE_NAME);
    const [text, origin, lofts] = await Promise.all([
      readFile(path, "utf8"),
      readWorldOrigin(region),
      readRunRecord<LoftsRecord>(`${GameDataset.Regions}/${region}/lofts`, fittedObjects),
    ]);
    const layers = parseMachineJson<LampLayer[]>(text);
    const place = new Vector3(...toRightHanded(origin));
    const bakeShadow = createLampShadowBaker(toCastingLoftGeometries(lofts));
    const lamps = layers.flatMap((layer) => toLayerLamps(layer, place, bakeShadow));
    const shadowCount = lamps.filter(({ cone }) => cone?.shadow).length;
    return {
      notes: [`${region} lamps: ${lamps.length} of ${layers.length} layers, ${shadowCount} with a shadow`],
      // A record the world would refuse leaves its whole region unread, so it is refused here
      objects: { [`${GameDataset.Regions}/${region}/lamps`]: z.encode(recordSchema, { lamps }) },
    };
  };

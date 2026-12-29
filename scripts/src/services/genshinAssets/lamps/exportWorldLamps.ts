import type { LampLayer } from "#src/models/genshinAssets/lamps/LampLayer";
import type { ObjectPointer } from "#src/models/genshinAssets/shared/ObjectPointer";
import type { ResolvedObject } from "#src/models/genshinAssets/shared/ResolvedObject";
import type { WorldOptions } from "#src/models/genshinAssets/world/WorldOptions";

import { SerializedClassId } from "#src/models/genshinAssets/lamps/SerializedClassId";
import { LAMP_LAYERS_FILE_NAME } from "#src/services/genshinAssets/lamps/constants";
import { getUniqueObjects } from "#src/services/genshinAssets/lamps/getUniqueObjects";
import { parseLampLight } from "#src/services/genshinAssets/lamps/parseLampLight";
import { pickPathIds } from "#src/services/genshinAssets/lamps/pickPathIds";
import { readLampCookies } from "#src/services/genshinAssets/lamps/readLampCookies";
import { readLampFalloffs } from "#src/services/genshinAssets/lamps/readLampFalloffs";
import { readLampLayers } from "#src/services/genshinAssets/lamps/readLampLayers";
import { readLayerObjects } from "#src/services/genshinAssets/lamps/readLayerObjects";
import { CAB_MAP_PATH } from "#src/services/genshinAssets/shared/constants";
import { resolveObjectPointer } from "#src/services/genshinAssets/shared/resolveObjectPointer";
import { readStreamLayerFiles } from "#src/services/genshinAssets/world/readStreamLayerFiles";
import { parseCabMap } from "#src/services/recreation/animeStudio/parseCabMap";
import { takeOne } from "@esposter/shared";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

// Every layer of a part of the open world that holds lights, written beside its streams' exports for `fit` to read, and
// How many there are
export const exportWorldLamps = async (
  world: Pick<WorldOptions, "streams">,
  worldDirectory: string,
): Promise<number> => {
  const [files, cabMapBytes] = await Promise.all([readStreamLayerFiles(worldDirectory, world), readFile(CAB_MAP_PATH)]);
  const cabMap = parseCabMap(cabMapBytes);
  const layers = await readLampLayers(files);
  const layerPointers = layers.map(({ file, objects }) => {
    const lights = readLayerObjects(objects, SerializedClassId.Light).map(({ bytes }) => parseLampLight(bytes));
    const resolve = (pointers: readonly ObjectPointer[]): ResolvedObject[] =>
      pointers.flatMap((pointer) => resolveObjectPointer(cabMap, file, pointer) ?? []);
    return {
      cookies: resolve(lights.map(({ cookie }) => cookie)),
      falloffs: resolve(lights.map(({ falloff }) => falloff)),
    };
  });
  const [cookies, falloffs] = [
    await readLampCookies(getUniqueObjects(layerPointers.flatMap((pointers) => pointers.cookies))),
    await readLampFalloffs(getUniqueObjects(layerPointers.flatMap((pointers) => pointers.falloffs))),
  ];
  const litLayers = layers.map(({ file, objects }, index): LampLayer => {
    const pointers = takeOne(layerPointers, index);
    return {
      cookies: pickPathIds(cookies, pointers.cookies),
      falloffs: pickPathIds(falloffs, pointers.falloffs),
      file,
      objects,
    };
  });
  await writeFile(join(worldDirectory, LAMP_LAYERS_FILE_NAME), JSON.stringify(litLayers));
  return litLayers.length;
};

import type { LampLayer } from "#src/models/genshinAssets/lamps/LampLayer";
import type { ObjectPointer } from "#src/models/genshinAssets/shared/ObjectPointer";
import type { ResolvedObject } from "#src/models/genshinAssets/shared/ResolvedObject";
import type { WorldOptions } from "#src/models/genshinAssets/world/WorldOptions";
import type { Vector } from "#src/models/shared/Vector";
import type { LampKey } from "genshin-engine";

import { AnimeStudioExportType } from "#src/models/genshinAssets/shared/AnimeStudioExportType";
import { AssetType } from "#src/models/genshinAssets/shared/AssetType";
import { exportResolvedAssets } from "#src/services/genshinAssets/blocks/exportResolvedAssets";
import { decodeCubeMaps } from "#src/services/genshinAssets/cubeMaps/decodeCubeMaps";
import { readTexture } from "#src/services/genshinAssets/fit/readTexture";
import { computeCookieProfile } from "#src/services/genshinAssets/lamps/computeCookieProfile";
import { computeCubeCookieTint } from "#src/services/genshinAssets/lamps/computeCubeCookieTint";
import { LAMP_LAYERS_FILE_NAME } from "#src/services/genshinAssets/lamps/constants";
import { parseLampFalloff } from "#src/services/genshinAssets/lamps/parseLampFalloff";
import { parseLampLight } from "#src/services/genshinAssets/lamps/parseLampLight";
import { readLampLayers } from "#src/services/genshinAssets/lamps/readLampLayers";
import { readLayerObjects } from "#src/services/genshinAssets/lamps/readLayerObjects";
import { CAB_MAP_PATH } from "#src/services/genshinAssets/shared/constants";
import { resolveObjectPointer } from "#src/services/genshinAssets/shared/resolveObjectPointer";
import { readStreamLayerFiles } from "#src/services/genshinAssets/world/readStreamLayerFiles";
import { parseCabMap } from "#src/services/recreation/animeStudio/parseCabMap";
import { takeOne, withFinalizerAsync } from "@esposter/shared";
import { createTempDirectory } from "@esposter/shared-node/cache";
import { readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";

// Each of these objects once, by its path ID
const uniqueObjects = (objects: readonly ResolvedObject[]): ResolvedObject[] => [
  ...new Map(objects.map((object) => [object.pathId, object])).values(),
];
// Of what was read by path ID, what these objects name
const pickPathIds = <TValue>(
  pathIdValueMap: Record<string, TValue>,
  objects: readonly ResolvedObject[],
): Record<string, TValue> =>
  Object.fromEntries(
    objects.flatMap(({ pathId }) => {
      const value = pathIdValueMap[pathId];
      return value ? [[pathId, value] as const] : [];
    }),
  );
// What the pictures a region's lights are thrown through leave of them, by their path IDs: a spot's is flat, and a
// Lamp's that shines every way is a cube, which the asset index does not name. The pictures are exported into a folder
// Of their own and removed once read
const readCookies = async (cookies: readonly ResolvedObject[]): Promise<Record<string, Vector[]>> => {
  const directory = await createTempDirectory("lamp-cookies-");
  return withFinalizerAsync(
    async () => {
      const { assets } = await exportResolvedAssets(cookies, [AssetType.Texture2D], directory);
      const flatPathIds = new Set(assets.map(({ pathId }) => pathId));
      const cubes = cookies.filter(({ pathId }) => !flatPathIds.has(pathId));
      await decodeCubeMaps(cubes, directory);
      const profiles = await Promise.all([
        ...assets.map(async ({ name, pathId }) => {
          const texture = await readTexture(join(directory, AssetType.Texture2D, `${name}.png`));
          return [pathId, computeCookieProfile(texture)] as const;
        }),
        ...cubes.map(async ({ pathId }) => {
          const pixels = await readFile(join(directory, `${pathId}.bgra`));
          return [pathId, [computeCubeCookieTint(pixels)]] as const;
        }),
      ]);
      return Object.fromEntries(profiles);
    },
    () => rm(directory, { force: true, recursive: true }),
  );
};
// The tables a region's lights fade by, by their path IDs, exported and removed the same way
const readFalloffs = async (falloffs: readonly ResolvedObject[]): Promise<Record<string, LampKey[]>> => {
  const directory = await createTempDirectory("lamp-falloffs-");
  return withFinalizerAsync(
    async () => {
      const { assets } = await exportResolvedAssets(
        falloffs,
        [AssetType.Texture2D],
        directory,
        AnimeStudioExportType.Raw,
      );
      const keys = await Promise.all(
        assets.map(async ({ name, pathId }) => {
          const bytes = await readFile(join(directory, AssetType.Texture2D, `${name}.dat`));
          return [pathId, parseLampFalloff(bytes)] as const;
        }),
      );
      return Object.fromEntries(keys);
    },
    () => rm(directory, { force: true, recursive: true }),
  );
};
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
    const lights = readLayerObjects(objects, "Light").map(({ bytes }) => parseLampLight(bytes));
    const resolve = (pointers: readonly ObjectPointer[]): ResolvedObject[] =>
      pointers.flatMap((pointer) => resolveObjectPointer(cabMap, file, pointer) ?? []);
    return {
      cookies: resolve(lights.map(({ cookie }) => cookie)),
      falloffs: resolve(lights.map(({ falloff }) => falloff)),
    };
  });
  const [cookies, falloffs] = [
    await readCookies(uniqueObjects(layerPointers.flatMap((pointers) => pointers.cookies))),
    await readFalloffs(uniqueObjects(layerPointers.flatMap((pointers) => pointers.falloffs))),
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

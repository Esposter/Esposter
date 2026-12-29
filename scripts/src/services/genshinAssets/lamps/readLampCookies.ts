import type { ResolvedObject } from "#src/models/genshinAssets/shared/ResolvedObject";
import type { Vector } from "#src/models/shared/Vector";

import { AssetType } from "#src/models/genshinAssets/shared/AssetType";
import { exportResolvedAssets } from "#src/services/genshinAssets/blocks/exportResolvedAssets";
import { decodeCubeMaps } from "#src/services/genshinAssets/cubeMaps/decodeCubeMaps";
import { readTexture } from "#src/services/genshinAssets/fit/readTexture";
import { computeCookieProfile } from "#src/services/genshinAssets/lamps/computeCookieProfile";
import { computeCubeCookieTint } from "#src/services/genshinAssets/lamps/computeCubeCookieTint";
import { withFinalizerAsync } from "@esposter/shared";
import { createTempDirectory } from "@esposter/shared-node/cache";
import { readFile, rm } from "node:fs/promises";
import { join } from "node:path";

// What the pictures a region's lights are thrown through leave of them, by their path IDs: a spot's is flat, and a
// Lamp's that shines every way is a cube, which the asset index does not name. The pictures are exported into a folder
// Of their own and removed once read
export const readLampCookies = async (cookies: readonly ResolvedObject[]): Promise<Record<string, Vector[]>> => {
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

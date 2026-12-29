import type { ResolvedObject } from "#src/models/genshinAssets/shared/ResolvedObject";

import { CUBE_FACE_COUNT, CUBE_PIXEL_BYTES } from "#src/services/genshinAssets/cubeMaps/constants";
import { createCubeMapScript } from "#src/services/genshinAssets/cubeMaps/createCubeMapScript";
import { execFileSync } from "@esposter/shared-node/child-process";
import { mkdir, readFile, rm } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";

// Each cube map's pixels as `<path ID>.png` in the folder, its six faces side by side in the order the game holds them
// (+X, −X, +Y, −Y, +Z, −Z), in linear light, in place of what the folder held
export const exportCubeMaps = async (cubes: readonly ResolvedObject[], directory: string): Promise<void> => {
  await rm(directory, { force: true, recursive: true });
  if (cubes.length === 0) return;
  await mkdir(directory, { recursive: true });
  execFileSync("pwsh", ["-NoProfile", "-Command", createCubeMapScript(cubes, directory)], { encoding: "utf8" });
  await Promise.all(
    cubes.map(async ({ pathId }) => {
      const path = join(directory, `${pathId}.bgra`);
      const pixels = await readFile(path);
      const size = Math.sqrt(pixels.length / CUBE_FACE_COUNT / CUBE_PIXEL_BYTES);
      const faces = sharp(pixels, { raw: { channels: CUBE_PIXEL_BYTES, height: size * CUBE_FACE_COUNT, width: size } });
      // The decoder writes blue first, and one face under another
      const image = await faces
        .recomb([
          [0, 0, 1],
          [0, 1, 0],
          [1, 0, 0],
        ])
        .removeAlpha()
        .raw()
        .toBuffer();
      const strips = Array.from({ length: CUBE_FACE_COUNT }, (_face, face) => ({
        input: image.subarray(face * size * size * 3, (face + 1) * size * size * 3),
        left: face * size,
        raw: { channels: 3 as const, height: size, width: size },
        top: 0,
      }));
      await sharp({ create: { background: "black", channels: 3, height: size, width: size * CUBE_FACE_COUNT } })
        .composite(strips)
        .png()
        .toFile(join(directory, `${pathId}.png`));
      await rm(path);
    }),
  );
};

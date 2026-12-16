import { PLANS_DIRECTORY } from "#src/services/genshinParity/shared/constants";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";

// Writes a page of raw RGB pixels as a PNG named under the plans folder, and returns the path it wrote
export const writePlanImage = async (name: string, pixels: Buffer, width: number, height: number): Promise<string> => {
  await mkdir(PLANS_DIRECTORY, { recursive: true });
  const imagePath = join(PLANS_DIRECTORY, `${name}.png`);
  await sharp(pixels, { raw: { channels: 3, height, width } })
    .png()
    .toFile(imagePath);
  return imagePath;
};

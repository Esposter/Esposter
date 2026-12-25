import type { IconGrid } from "#src/models/genshinAssets/fit/IconGrid";

import { BYTE } from "#src/services/shared/constants";
import sharp from "sharp";

const CHANNELS = 4;
// An icon read down to a grid `cells` wide, a cell covered where the icon paints more than half of it
export const readIconGrid = async (icon: Buffer | string, cells: number): Promise<IconGrid> => {
  const data = await sharp(icon).ensureAlpha().resize(cells, cells).raw().toBuffer();
  const colours = new Float32Array(cells * cells * 3);
  const covered = new Uint8Array(cells * cells);
  for (let cell = 0; cell < covered.length; cell++) {
    for (let channel = 0; channel < 3; channel++)
      colours[cell * 3 + channel] = (data[cell * CHANNELS + channel] ?? 0) / BYTE;
    covered[cell] = (data[cell * CHANNELS + 3] ?? 0) / BYTE > 0.5 ? 1 : 0;
  }
  return { cells, colours, covered, coveredCount: covered.reduce((sum, cell) => sum + cell, 0) };
};

import type { LampCells } from "#src/models/lamps/LampCells";

import { LAMP_CELL_TEXTURE_WIDTH } from "#src/lamps/constants";
import { DataTexture, FloatType, RedFormat } from "three";

// The cubes' list as the texture a material reads it from, in rows of `LAMP_CELL_TEXTURE_WIDTH`, the last filled out
export const createLampCellTexture = ({ entries }: Pick<LampCells, "entries">): DataTexture => {
  const height = Math.ceil(entries.length / LAMP_CELL_TEXTURE_WIDTH);
  const data = new Float32Array(LAMP_CELL_TEXTURE_WIDTH * height);
  data.set(entries);
  const texture = new DataTexture(data, LAMP_CELL_TEXTURE_WIDTH, height, RedFormat, FloatType);
  texture.needsUpdate = true;
  return texture;
};

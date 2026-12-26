import type { RgbColor } from "#src/models/genshinAssets/relief/RgbColor";
import type { GroundPoint } from "genshin-engine";

import { MAP_PICTURE_TILE_SIZE } from "#src/services/genshinAssets/relief/constants";
import { PNG_EXTENSION } from "#src/services/genshinAssets/shared/constants";
import { SPRITE_DIRECTORY } from "#src/services/genshinAssets/sprites/constants";
import { exportSpritesByName } from "#src/services/genshinAssets/sprites/exportSpritesByName";
import { existsSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";

// The side of the squares the picture is read as the mean of, in metres, wide enough that a road or a line of ink is
// Lost in the land round it
const PICTURE_CELL_SIZE = 8;
const TILE_CELL_COUNT = MAP_PICTURE_TILE_SIZE / PICTURE_CELL_SIZE;
const getTileName = (x: number, z: number): string =>
  `UI_MapBack_${Math.floor(x / MAP_PICTURE_TILE_SIZE)}_${Math.floor(z / MAP_PICTURE_TILE_SIZE)}`;
const getTilePath = (name: string): string => join(SPRITE_DIRECTORY, `${name}${PNG_EXTENSION}`);
// The game's own map, read as a colour at a place in the game's x and z, over the places given: its squares are
// Exported beside every other export where the install holds them, and only colours fitted to them leave this machine.
// A square holds its highest x at its top and its highest z at its left. A place off the painted map has no colour
export const readMapPicture = async (
  places: readonly GroundPoint[],
): Promise<(place: GroundPoint) => RgbColor | undefined> => {
  const names = [...new Set(places.map(({ x, z }) => getTileName(x, z)))];
  const unexported = names.filter((name) => !existsSync(getTilePath(name)));
  if (unexported.length > 0) await exportSpritesByName(unexported);
  const tileMap = new Map(
    await Promise.all(
      names
        .filter((name) => existsSync(getTilePath(name)))
        .map(
          async (name) =>
            [
              name,
              await sharp(getTilePath(name)).resize(TILE_CELL_COUNT, TILE_CELL_COUNT).removeAlpha().raw().toBuffer(),
            ] as const,
        ),
    ),
  );
  return ({ x, z }) => {
    const tile = tileMap.get(getTileName(x, z));
    if (!tile) return undefined;
    const getCell = (value: number): number => {
      const share = value / MAP_PICTURE_TILE_SIZE - Math.floor(value / MAP_PICTURE_TILE_SIZE);
      return Math.min(Math.floor((1 - share) * TILE_CELL_COUNT), TILE_CELL_COUNT - 1);
    };
    const offset = (getCell(x) * TILE_CELL_COUNT + getCell(z)) * 3;
    return [tile[offset] ?? 0, tile[offset + 1] ?? 0, tile[offset + 2] ?? 0];
  };
};

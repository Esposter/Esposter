import type { Types } from "phaser";

import { describe } from "vitest";

// A Tiled object at a tile, carrying the properties its kind reads, as a map's object layer holds it
export const createTiledObject = (
  x: number,
  y: number,
  properties: Types.Tilemaps.TiledObject["properties"],
): { x: number; y: number } & Types.Tilemaps.TiledObject => ({ id: 0, name: "", properties, type: "", x, y });

describe.todo("createTiledObject");

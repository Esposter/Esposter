import type { Tilemaps } from "phaser";

import { TilemapKey } from "#shared/generated/tiled/propertyTypes/enum/TilemapKey";
import { HOME_PRESSURE_GATE } from "#src/services/dungeons/gridEngine/constants";
import { readCollisionGrid } from "#src/services/dungeons/gridEngine/readCollisionGrid";
import { readCollisionLayers } from "#src/services/dungeons/gridEngine/readCollisionLayers";
import { createGridEngine } from "grid-engine-headless";

// A tilemap's engine: its layers' collision read as one grid, so a blocking tile on any layer blocks the position it
// Covers
export const createWorldGridEngine = (tilemap: Tilemaps.Tilemap, key: TilemapKey) =>
  readCollisionGrid(readCollisionLayers(tilemap)).andThen((tiles) =>
    createGridEngine({ pressureGates: key === TilemapKey.Home ? [HOME_PRESSURE_GATE] : [], tiles }),
  );

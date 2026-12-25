import type { GridEngineConfig } from "grid-engine-headless";

import { TilemapKey } from "#shared/generated/tiled/propertyTypes/enum/TilemapKey";
import { HOME_PRESSURE_GATE } from "#src/services/dungeons/gridEngine/constants";

export const TilemapPressureGateMap = {
  [TilemapKey.Home]: [HOME_PRESSURE_GATE],
  [TilemapKey.HomeBuilding1]: [],
  [TilemapKey.HomeBuilding2]: [],
} as const satisfies Record<TilemapKey, Required<GridEngineConfig>["pressureGates"]>;

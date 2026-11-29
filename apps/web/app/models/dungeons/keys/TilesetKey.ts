import { BaseTilesetKey } from "#shared/generated/tiled/propertyTypes/enum/BaseTilesetKey";
import { mergeObjectsStrict } from "@esposter/shared";

const ExtraTilesetKey = { Dungeon: "Dungeon" } as const;

export const TilesetKey = mergeObjectsStrict(BaseTilesetKey, ExtraTilesetKey);
export type TilesetKey = (typeof TilesetKey)[keyof typeof TilesetKey];

export const TilesetKeys = Object.values(TilesetKey);

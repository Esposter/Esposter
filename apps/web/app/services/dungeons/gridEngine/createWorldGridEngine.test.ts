import type { Tilemaps } from "phaser";

import { LayerName } from "#shared/generated/tiled/layers/Home/LayerName";
import { NpcId } from "#shared/generated/tiled/propertyTypes/enum/NpcId";
import { TilemapKey } from "#shared/generated/tiled/propertyTypes/enum/TilemapKey";
import home from "#src/assets/dungeons/scene/world/Home/tilemap.json";
import { TileProperty } from "#src/models/dungeons/tilemap/TileProperty";
import { HOME_PRESSURE_GATE } from "#src/services/dungeons/gridEngine/constants";
import { createWorldGridEngine } from "#src/services/dungeons/gridEngine/createWorldGridEngine";
import { getObjectUnitPosition } from "#src/services/dungeons/tilemap/getObjectUnitPosition";
import { TilemapPressureGateMap } from "#src/services/dungeons/tilemap/TilemapPressureGateMap";
import { takeOne } from "@esposter/shared";
import { GridEngineErrorKind } from "grid-engine-headless";
import { err, ok } from "neverthrow";
import { describe, expect, test } from "vitest";

// A one-cell tilemap whose layers each hold one tile, or nothing where the layer has no tile at that cell
const createTilemap = (layers: { isDrawn: boolean; name: string; tile: boolean | null }[]) =>
  ({
    getTileAt: (_x: number, _y: number, _nonNull: boolean, layerIndex: number) => {
      const { tile } = takeOne(layers, layerIndex);
      if (tile === null) return null;
      return { properties: { [TileProperty.Collision]: tile } };
    },
    height: 1,
    // Phaser's layer data holds no tilemap layer as null, not undefined, for a layer that was never drawn
    layers: layers.map(({ isDrawn, name }) => ({ name, tilemapLayer: isDrawn ? {} : null })),
    width: 1,
  }) as unknown as Tilemaps.Tilemap;

describe(createWorldGridEngine, () => {
  const POSITION = { x: 0, y: 0 };

  test.each([TilemapKey.HomeBuilding1, TilemapKey.HomeBuilding2])("the indoor map %s has no pressure gates", (key) => {
    expect.hasAssertions();

    expect(TilemapPressureGateMap[key]).toStrictEqual([]);
  });

  test("the patrol John walks crosses an open plate that unlocks the Home passage", () => {
    expect.hasAssertions();

    const { gate, plate } = HOME_PRESSURE_GATE;
    const { height, width } = home;
    const layers = home.layers.filter((layer) => layer.data);
    const tilemap = {
      getTileAt: (x: number, y: number, _nonNull: boolean, index: number) => {
        const layer = takeOne(layers, index);
        if (!layer.data?.[y * width + x]) return null;
        return { properties: { [TileProperty.Collision]: layer.name === LayerName.Collision } };
      },
      height,
      layers: layers.map(({ name }) => ({ name, tilemapLayer: {} })),
      tileHeight: home.tileheight,
      tileWidth: home.tilewidth,
      width,
    } as unknown as Tilemaps.Tilemap;
    const patrol = home.layers.flatMap((layer) => layer.layers ?? []).find(({ name }) => name === NpcId.John);
    const path = patrol?.objects.map((object) => getObjectUnitPosition(tilemap, object));
    const engine = createWorldGridEngine(tilemap, TilemapPressureGateMap[TilemapKey.Home]).match(
      (gridEngine) => gridEngine,
      (error) => expect.fail(error.kind),
    );

    expect(path).toContainEqual(plate);
    expect(engine.checkIsBlocked(gate)).toBe(true);

    const arrival = engine.addCharacter({ id: NpcId.John, startPosition: plate });

    expect(arrival).toStrictEqual(ok());
    expect(engine.checkIsBlocked(gate)).toBe(false);
  });

  test("a blocking tile on any layer blocks its position", () => {
    expect.hasAssertions();

    const tilemap = createTilemap([
      { isDrawn: true, name: LayerName.Ground, tile: false },
      { isDrawn: true, name: LayerName.Collision, tile: true },
    ]);

    expect(createWorldGridEngine(tilemap, []).map((gridEngine) => gridEngine.checkIsBlocked(POSITION))).toStrictEqual(
      ok(true),
    );
  });

  test("a position whose tiles are all open is open", () => {
    expect.hasAssertions();

    const tilemap = createTilemap([
      { isDrawn: true, name: LayerName.Ground, tile: false },
      { isDrawn: true, name: LayerName.Collision, tile: false },
    ]);

    expect(createWorldGridEngine(tilemap, []).map((gridEngine) => gridEngine.checkIsBlocked(POSITION))).toStrictEqual(
      ok(false),
    );
  });

  test("a layer that was never drawn is refused by its name", () => {
    expect.hasAssertions();

    const tilemap = createTilemap([{ isDrawn: false, name: LayerName.Ground, tile: false }]);

    expect(createWorldGridEngine(tilemap, []).map((gridEngine) => gridEngine.checkIsBlocked(POSITION))).toStrictEqual(
      err({ kind: GridEngineErrorKind.InvalidGrid, layer: LayerName.Ground }),
    );
  });
});

import { TilemapKey } from "#shared/generated/tiled/propertyTypes/enum/TilemapKey";
import { useDungeonsStore } from "#src/store/dungeons/index";
import { useWorldSceneStore } from "#src/store/dungeons/world/scene";
import { setupPlayerTeleport } from "#src/store/dungeons/world/setupPlayerTeleport.test";
import { Direction } from "grid-engine-headless";
import { describe, expect, test, vi } from "vitest";

// The dungeons store imports Phaser, which cannot initialise under the test environment
vi.mock(import("#src/store/dungeons/index"), () => import("#src/store/dungeons/useDungeonsStore.test"));

describe(useWorldSceneStore, () => {
  const teleport = setupPlayerTeleport();

  test("a switch to a tilemap stores the tilemap and the player's tile, then teleports the player there", async () => {
    expect.hasAssertions();

    const dungeonsStore = useDungeonsStore();
    const { save } = storeToRefs(dungeonsStore);
    const worldSceneStore = useWorldSceneStore();
    const { switchToTilemap } = worldSceneStore;
    const position = { x: 5, y: 7 };
    await switchToTilemap(TilemapKey.HomeBuilding1, position, Direction.Up);

    expect(save.value.tilemapKey).toBe(TilemapKey.HomeBuilding1);
    expect(save.value.player.position).toStrictEqual(position);
    expect(teleport).toHaveBeenCalledExactlyOnceWith(position, Direction.Up);
  });
});

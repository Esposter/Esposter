import { TilemapKey } from "#shared/generated/tiled/propertyTypes/enum/TilemapKey";
import { useDungeonsStore } from "#src/store/dungeons/index";
import { useWorldPlayerStore } from "#src/store/dungeons/world/player";
import { setupPlayerTeleport } from "#src/store/dungeons/world/setupPlayerTeleport.test";
import { Direction } from "grid-engine-headless";
import { describe, expect, test, vi } from "vitest";

// The dungeons store imports Phaser, which cannot initialise under the test environment
vi.mock(import("#src/store/dungeons/index"), () => import("#src/store/dungeons/useDungeonsStore.test"));

describe(useWorldPlayerStore, () => {
  const teleport = setupPlayerTeleport();

  test("a respawn into a smaller tilemap places the player at the respawn location on that tilemap", async () => {
    expect.hasAssertions();

    const respawnPosition = { x: 5, y: 7 };
    const dungeonsStore = useDungeonsStore();
    const { save } = storeToRefs(dungeonsStore);
    // The player was left outside the respawn tilemap's grid, on Home
    save.value.player.position = { x: 6, y: 21 };
    save.value.player.respawnLocation = {
      direction: Direction.Up,
      position: respawnPosition,
      tilemapKey: TilemapKey.HomeBuilding1,
    };
    const worldPlayerStore = useWorldPlayerStore();
    const { respawn } = worldPlayerStore;
    await respawn();

    expect(save.value.tilemapKey).toBe(TilemapKey.HomeBuilding1);
    expect(save.value.player.position).toStrictEqual(respawnPosition);
    expect(teleport).toHaveBeenCalledExactlyOnceWith(respawnPosition, Direction.Up);
  });
});

import type { PhaserEvents } from "#src/models/phaser/PhaserEvents";

import { TilemapKey } from "#shared/generated/tiled/propertyTypes/enum/TilemapKey";
import { Save } from "#shared/models/dungeons/data/Save";
import { phaserEventEmitter } from "#src/services/phaser/phaserEventEmitter";
import { useDungeonsStore } from "#src/store/dungeons/index";
import { useWorldPlayerStore } from "#src/store/dungeons/world/player";
import { Direction } from "grid-engine-headless";
import { createPinia, setActivePinia } from "pinia";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

// The dungeons store imports Phaser, which cannot initialise under the test environment
vi.mock(import("#src/store/dungeons/index"), () => import("#src/store/dungeons/useDungeonsStore.test"));

describe(useWorldPlayerStore, () => {
  // The player component is not mounted here, so a handler stands in for it and records the command it is sent
  const teleport = vi.fn<PhaserEvents["playerTeleport"]>();

  beforeEach(() => {
    phaserEventEmitter.on("playerTeleport", teleport);
    setActivePinia(createPinia());
    const dungeonsStore = useDungeonsStore();
    const { save } = storeToRefs(dungeonsStore);
    save.value = new Save();
  });

  afterEach(() => {
    phaserEventEmitter.off("playerTeleport", teleport);
  });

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

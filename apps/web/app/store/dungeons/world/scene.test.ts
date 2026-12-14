import type { PhaserEvents } from "#src/models/phaser/PhaserEvents";

import { TilemapKey } from "#shared/generated/tiled/propertyTypes/enum/TilemapKey";
import { Save } from "#shared/models/dungeons/data/Save";
import { phaserEventEmitter } from "#src/services/phaser/phaserEventEmitter";
import { useDungeonsStore } from "#src/store/dungeons/index";
import { useWorldSceneStore } from "#src/store/dungeons/world/scene";
import { Direction } from "grid-engine-headless";
import { createPinia, setActivePinia } from "pinia";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

// The dungeons store imports Phaser, which cannot initialise under the test environment
vi.mock(import("#src/store/dungeons/index"), () => import("#src/store/dungeons/useDungeonsStore.test"));

describe(useWorldSceneStore, () => {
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

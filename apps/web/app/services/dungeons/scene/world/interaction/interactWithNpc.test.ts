// @vitest-environment nuxt
/* oxlint-disable vitest/prefer-import-in-mock -- runtime: a partial fake: the typed module would load Phaser and its
   full store type; A partial fake: the typed engine has members this test never reads; Phaser cannot initialise under
   the test environment, and no test reads its values; vue-phaserjs loads Phaser, and only the fade effect sleeps the
   scene */
import type { GridEngine } from "grid-engine-headless";
import type { SceneWithPlugins } from "vue-phaserjs";

import { NpcId } from "#shared/generated/tiled/propertyTypes/enum/NpcId";
import { EffectType } from "#src/models/dungeons/npc/effect/EffectType";
import { CharacterId } from "#src/models/dungeons/scene/world/CharacterId";
import { Npc } from "#src/models/dungeons/scene/world/Npc";
import { PlayerSpecialInput } from "#src/models/dungeons/UI/input/PlayerSpecialInput";
import { interactWithNpc } from "#src/services/dungeons/scene/world/interaction/interactWithNpc";
import { useDialogStore } from "#src/store/dungeons/dialog";
import { useDungeonsStore } from "#src/store/dungeons/index";
import { useWorldDialogStore } from "#src/store/dungeons/world/dialog";
import { useNpcStore } from "#src/store/dungeons/world/npc";
import { useWorldSceneStore } from "#src/store/dungeons/world/scene";
import { ID_SEPARATOR, waitForSynchronizedFunctions } from "@esposter/shared";
import { Direction } from "grid-engine-headless";
import { ok } from "neverthrow";
import { createPinia, setActivePinia } from "pinia";
import { beforeEach, describe, expect, test, vi } from "vitest";

vi.mock(import("#src/store/dungeons/index"), () => import("#src/store/dungeons/index.test"));

// The typing of a message into the dialog is Phaser's, so the message is taken as typed the moment it is shown
vi.mock("#src/services/dungeons/dialog/animateDialogMessage", () => ({
  animateDialogMessage: () => Promise.resolve(),
}));

// The scene's camera and timing are Phaser's, and only the fade effect reaches them, which this test does not run
vi.mock("phaser", () => ({ Cameras: { Scene2D: { Events: {} } } }));
vi.mock("vue-phaserjs", () => ({ sleepScene: () => Promise.resolve() }));

describe(interactWithNpc, () => {
  // An NPC patrolling from (2, 2) to (3, 2), mid-step: the engine still holds it on the tile it left, and its patrol
  // Index already names the tile it is entering
  const leavingPosition = { x: 2, y: 2 };
  const enteringPosition = { x: 3, y: 2 };
  const scene = { cameras: { main: { worldView: { bottom: 576, x: 0 } } } } as unknown as SceneWithPlugins;

  beforeEach(() => {
    setActivePinia(createPinia());
    const npcStore = useNpcStore();
    const { getSlice } = npcStore;
    const npc = new Npc({
      effects: [{ messages: ["Hello"], type: EffectType.Message }],
      id: `${CharacterId.Npc}${ID_SEPARATOR}${NpcId.John}`,
      name: NpcId.John,
      path: { 0: leavingPosition, 1: enteringPosition },
      pathIndex: 1,
    });
    getSlice().initializeCursorPaginationData({ items: [npc], nextCursor: "" });
    const worldSceneStore = useWorldSceneStore();
    const { gridEngine } = storeToRefs(worldSceneStore);
    gridEngine.value = {
      readCharacter: () => ok({ facingDirection: Direction.Right, position: leavingPosition, progress: 0.5 }),
      turnTowards: () => ok(undefined),
    } as unknown as GridEngine;
  });

  test.each([
    ["the tile it is leaving", { x: 1, y: 2 }, Direction.Right],
    ["the tile it is entering", { x: 4, y: 2 }, Direction.Left],
  ])(
    "a player facing %s opens the dialog, which closes once the message is confirmed",
    async (_name, position, direction) => {
      expect.hasAssertions();

      const dungeonsStore = useDungeonsStore();
      const { save } = storeToRefs(dungeonsStore);
      save.value.player.position = position;
      save.value.player.direction = direction;
      const worldDialogStore = useWorldDialogStore();
      const { isDialogVisible } = storeToRefs(worldDialogStore);
      const dialogStore = useDialogStore();
      const { onPlayerInput } = dialogStore;
      const interaction = interactWithNpc(scene);

      expect(isDialogVisible.value).toBe(true);

      await waitForSynchronizedFunctions();
      await onPlayerInput(scene, PlayerSpecialInput.Confirm);

      await expect(interaction).resolves.toBe(true);
      expect(isDialogVisible.value).toBe(false);
    },
  );

  test("a player facing a tile the NPC is not on opens nothing", async () => {
    expect.hasAssertions();

    const dungeonsStore = useDungeonsStore();
    const { save } = storeToRefs(dungeonsStore);
    save.value.player.position = { x: 2, y: 4 };
    save.value.player.direction = Direction.Up;
    const worldDialogStore = useWorldDialogStore();
    const { isDialogVisible } = storeToRefs(worldDialogStore);

    await expect(interactWithNpc(scene)).resolves.toBe(false);
    expect(isDialogVisible.value).toBe(false);
  });
});

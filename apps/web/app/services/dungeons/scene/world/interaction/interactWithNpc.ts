import type { SceneWithPlugins } from "vue-phaserjs";

import { getOppositeDirection } from "#src/services/dungeons/direction/getOppositeDirection";
import { applyNpcEffects } from "#src/services/dungeons/scene/world/applyNpcEffects";
import { getInteractiveObject } from "#src/services/dungeons/scene/world/interaction/getInteractiveObject";
import { usePlayerStore } from "#src/store/dungeons/player";
import { useNpcStore } from "#src/store/dungeons/world/npc";
import { useWorldSceneStore } from "#src/store/dungeons/world/scene";
import { noop, takeOne } from "@esposter/shared";

export const interactWithNpc = async (scene: SceneWithPlugins) => {
  const playerStore = usePlayerStore();
  const { player } = storeToRefs(playerStore);
  const npcStore = useNpcStore();
  const { items } = storeToRefs(npcStore);
  const worldSceneStore = useWorldSceneStore();
  const { gridEngine } = storeToRefs(worldSceneStore);
  // An NPC stands on the tile the engine holds it on, and during a step that is the one it is leaving, while its patrol
  // Index already names the one it is entering. Both are tiles it occupies, so a player facing either one reaches it
  const npc = items.value.find((npcItem) =>
    getInteractiveObject(
      gridEngine.value?.readCharacter(npcItem.id).match(
        ({ position }) => [position, takeOne(npcItem.path, npcItem.pathIndex)],
        // A character the engine does not hold yet is on no tile, so there is nothing to reach and nothing to report
        () => [],
      ) ?? [],
    ),
  );
  if (!npc) return false;

  gridEngine.value?.turnTowards(npc.id, getOppositeDirection(player.value.direction)).match(noop, console.error);
  await applyNpcEffects(scene, npc);
  return true;
};

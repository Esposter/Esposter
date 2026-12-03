import type { Effect } from "#src/models/dungeons/scene/world/interaction/Effect";

import { DungeonsKeys } from "#shared/generated/hostedAssetKeys/dungeonsKeys";
import { TeleportObjectProperty } from "#shared/generated/tiled/propertyTypes/class/TeleportObjectProperty";
import { teleportTargetSchema } from "#src/models/dungeons/tilemap/TeleportTarget";
import { getPositionAfterDirectionMovement } from "#src/services/dungeons/direction/getPositionAfterDirectionMovement";
import { fadeOutThen } from "#src/services/dungeons/scene/fadeOutThen";
import { getDoorPosition } from "#src/services/dungeons/scene/world/interaction/getDoorPosition";
import { getInteractiveObject } from "#src/services/dungeons/scene/world/interaction/getInteractiveObject";
import { getDungeonsSoundEffect } from "#src/services/dungeons/sound/getDungeonsSoundEffect";
import { getTiledObjectProperty } from "#src/services/dungeons/tilemap/getTiledObjectProperty";
import { usePlayerStore } from "#src/store/dungeons/player";
import { useWorldSceneStore } from "#src/store/dungeons/world/scene";
import { withFinalizerAsync } from "@esposter/shared";
import { useCameraStore } from "vue-phaserjs";

export const doorInteractionEffect: Effect = (scene, teleportObjects) => {
  const teleportObject = getInteractiveObject(teleportObjects);
  if (!teleportObject) return false;

  const teleportTargetTiledObjectProperty = getTiledObjectProperty(
    teleportObject.properties,
    TeleportObjectProperty.Target,
    teleportTargetSchema,
  );
  const cameraStore = useCameraStore();
  const { fadeIn } = cameraStore;
  const worldSceneStore = useWorldSceneStore();
  const { switchToTilemap } = worldSceneStore;
  const playerStore = usePlayerStore();
  const { player } = storeToRefs(playerStore);
  getDungeonsSoundEffect(scene, DungeonsKeys.SoundOpenDoor).play();
  fadeOutThen(scene, () =>
    withFinalizerAsync(
      async () => {
        const { id, tilemapKey } = teleportTargetTiledObjectProperty.value;
        const doorPosition = getDoorPosition(scene, tilemapKey, id);
        const playerPosition = getPositionAfterDirectionMovement(doorPosition, player.value.direction);
        await switchToTilemap(tilemapKey, playerPosition);
      },
      () => {
        fadeIn(scene);
      },
    ),
  );
  return true;
};

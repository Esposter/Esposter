import type { Position } from "grid-engine-headless";

import { NpcObjectProperty } from "#shared/generated/tiled/propertyTypes/class/NpcObjectProperty";
import { NpcPathObjectProperty } from "#shared/generated/tiled/propertyTypes/class/NpcPathObjectProperty";
import { ObjectType } from "#shared/generated/tiled/propertyTypes/class/ObjectType";
import { npcIdSchema } from "#shared/models/dungeons/keys/NpcId";
import { SpritesheetKey } from "#shared/models/dungeons/keys/spritesheet/SpritesheetKey";
import { CharacterId } from "#src/models/dungeons/scene/world/CharacterId";
import { Npc } from "#src/models/dungeons/scene/world/Npc";
import { getNpc } from "#src/services/dungeons/npc/getNpc";
import { getObjects } from "#src/services/dungeons/scene/world/getObjects";
import { getTiledObjectProperty } from "#src/services/dungeons/tilemap/getTiledObjectProperty";
import { useNpcStore } from "#src/store/dungeons/world/npc";
import { useWorldSceneStore } from "#src/store/dungeons/world/scene";
import { ID_SEPARATOR, NotFoundError } from "@esposter/shared";
import { Direction } from "grid-engine-headless";
import { z } from "zod";

export const readNpcs = () => {
  const npcStore = useNpcStore();
  const { getSlice } = npcStore;
  const npcs: Npc[] = [];
  const worldSceneStore = useWorldSceneStore();
  const { objectLayerMap, tilemap } = storeToRefs(worldSceneStore);
  if (!objectLayerMap.value) throw new NotFoundError(readNpcs.name, ObjectType.Npc);

  for (const [layerName, npcLayer] of objectLayerMap.value.entries()) {
    if (!(layerName.includes(ObjectType.Npc) && npcLayer)) continue;

    const npcLayerObjects = getObjects(tilemap.value, npcLayer);
    const npcObject = npcLayerObjects.find((object) => object.type === ObjectType.Npc);
    if (!npcObject) continue;

    const npcPathObjects = npcLayerObjects.filter((object) => object.type === ObjectType.NpcPath);
    const npcPath: Record<number, Position> = { 0: { x: npcObject.x, y: npcObject.y } };

    for (const { properties, x, y } of npcPathObjects) {
      const indexTiledObjectProperty = getTiledObjectProperty(
        properties,
        NpcPathObjectProperty.Index,
        z.int().nonnegative(),
      );
      npcPath[indexTiledObjectProperty.value] = { x, y };
    }

    const idTiledObjectProperty = getTiledObjectProperty(npcObject.properties, NpcObjectProperty.Id, npcIdSchema);
    const { frame, id, ...rest } = getNpc(idTiledObjectProperty.value);
    // The sheet has one side pose, facing right, and no left-facing set, so left walks the same frames and the
    // Character component flips them for it
    const sideWalkingAnimation = { leftFoot: frame + 8, rightFoot: frame + 9, standing: frame + 2 };
    npcs.push(
      new Npc({
        asset: { frame, key: SpritesheetKey.Npc },
        id: `${CharacterId.Npc}${ID_SEPARATOR}${id}`,
        name: id,
        path: npcPath,
        singleSidedSpritesheetDirection: Direction.Right,
        walkingAnimationMapping: {
          [Direction.Down]: { leftFoot: frame + 4, rightFoot: frame + 5, standing: frame },
          [Direction.Left]: sideWalkingAnimation,
          [Direction.Right]: sideWalkingAnimation,
          [Direction.Up]: { leftFoot: frame + 6, rightFoot: frame + 7, standing: frame + 1 },
        },
        ...rest,
      }),
    );
  }

  getSlice().initializeCursorPaginationData({ items: npcs, nextCursor: "" });
};

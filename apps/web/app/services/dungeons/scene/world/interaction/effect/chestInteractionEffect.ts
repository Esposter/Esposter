import type { Effect } from "#src/models/dungeons/scene/world/interaction/Effect";

import { DungeonsKeys } from "#shared/generated/hostedAssetKeys/dungeonsKeys";
import { ChestObjectProperty } from "#shared/generated/tiled/propertyTypes/class/ChestObjectProperty";
import { itemIdSchema } from "#shared/models/dungeons/item/ItemId";
import { getItem } from "#shared/services/dungeons/item/getItem";
import { DialogMessage } from "#src/models/dungeons/UI/dialog/DialogMessage";
import { getPositionId } from "#src/services/dungeons/direction/getPositionId";
import { getInteractiveObject } from "#src/services/dungeons/scene/world/interaction/getInteractiveObject";
import { getDungeonsSoundEffect } from "#src/services/dungeons/sound/getDungeonsSoundEffect";
import { getTiledObjectProperty } from "#src/services/dungeons/tilemap/getTiledObjectProperty";
import { useInventorySceneStore } from "#src/store/dungeons/inventory/scene";
import { useWorldDialogStore } from "#src/store/dungeons/world/dialog";
import { useWorldSceneStore } from "#src/store/dungeons/world/scene";

export const chestInteractionEffect: Effect = async (scene, chestObjects) => {
  const chestObject = getInteractiveObject(chestObjects);
  if (!chestObject) return false;

  const worldSceneStore = useWorldSceneStore();
  const { worldData } = storeToRefs(worldSceneStore);
  const worldDialogStore = useWorldDialogStore();
  const { showMessages } = worldDialogStore;
  const inventorySceneStore = useInventorySceneStore();
  const { inventory } = storeToRefs(inventorySceneStore);
  const itemIdTiledObjectProperty = getTiledObjectProperty(
    chestObject.properties,
    ChestObjectProperty.ItemId,
    itemIdSchema,
  );
  const positionId = getPositionId(chestObject);
  const chest = worldData.value.chestMap[positionId];
  if (!chest || chest.isOpened) {
    await showMessages(scene, [new DialogMessage({ text: "There is nothing left in the chest." })]);
    return true;
  }

  const item = inventory.value.find(({ id }) => id === itemIdTiledObjectProperty.value);
  if (item) item.quantity++;
  else inventory.value.push({ ...getItem(itemIdTiledObjectProperty.value), quantity: 1 });
  chest.isOpened = true;

  getDungeonsSoundEffect(scene, DungeonsKeys.SoundOpenChest).play();
  await showMessages(scene, [new DialogMessage({ text: `You've obtained ${itemIdTiledObjectProperty.value}.` })]);
  return true;
};

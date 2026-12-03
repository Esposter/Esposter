import type { Item } from "#shared/models/dungeons/item/Item";
import type { Monster } from "#shared/models/dungeons/monster/Monster";
import type { SceneWithPlugins } from "vue-phaserjs";

import { consumeItem } from "#src/services/dungeons/item/consumeItem";
import { getActiveItemResolvers } from "#src/services/dungeons/item/getActiveItemResolvers";
import { battleStateMachine } from "#src/services/dungeons/scene/battle/battleStateMachine";
import { notifyPhaser } from "#src/services/phaser/notifyPhaser";

export const activateItem = async (scene: SceneWithPlugins, item: Ref<Item>, monster: Ref<Monster>) => {
  // The resolvers are ordered by precedence, so the first active one owns the item
  const [itemResolver] = getActiveItemResolvers(item, monster);
  if (!itemResolver) return;

  const nextStateName = await itemResolver.handleItem(scene, item, monster);
  // The item scene tells the battle state that launched it, which moves on once the item has been used
  notifyPhaser("useItem", scene, item.value, monster.value, () => battleStateMachine.setState(nextStateName));
  consumeItem(item);
};

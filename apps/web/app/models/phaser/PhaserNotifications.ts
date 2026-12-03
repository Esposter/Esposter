import type { Item } from "#shared/models/dungeons/item/Item";
import type { Monster } from "#shared/models/dungeons/monster/Monster";
import type { EffectCompleteEventKey } from "#src/models/phaser/EffectCompleteEventKey";
import type { SceneWithPlugins } from "vue-phaserjs";

// What is told to whoever happens to be waiting for it: the battle state that launched a scene, or the next effect of
// An NPC. Nothing waiting is the ordinary case, so these go through `notifyPhaser`, which does not mind
export interface PhaserNotifications extends Record<EffectCompleteEventKey, () => void> {
  switchMonster: (monster: Monster) => void;
  unswitchMonster: () => void;
  unuseItem: () => void;
  useItem: (scene: SceneWithPlugins, item: Item, monster: Monster, onComplete: () => Promise<void>) => void;
}

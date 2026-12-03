/* oxlint-disable vitest/prefer-import-in-mock -- runtime: a partial fake: the state machine and the notification load
   Phaser, and the resolver is a stand-in whose only job is to answer the next state */
import type { Item } from "#shared/models/dungeons/item/Item";
import type { Monster } from "#shared/models/dungeons/monster/Monster";
import type { SceneWithPlugins } from "vue-phaserjs";

import { ItemId } from "#shared/generated/tiled/propertyTypes/enum/ItemId";
import { ItemEffectType } from "#shared/models/dungeons/item/ItemEffectType";
import { MonsterKey } from "#shared/models/dungeons/keys/MonsterKey";
import { Monster as MonsterModel } from "#shared/models/dungeons/monster/Monster";
import { StateName } from "#src/models/dungeons/state/battle/StateName";
import { activateItem } from "#src/services/dungeons/item/activateItem";
import { takeOne } from "@esposter/shared";
import { describe, expect, test, vi } from "vitest";

const { consumeItem, notifyPhaser, setState } = vi.hoisted(() => ({
  consumeItem: vi.fn<(item: unknown) => void>(),
  notifyPhaser: vi.fn<(...args: unknown[]) => void>(),
  setState: vi.fn<(stateName: StateName) => void>(),
}));

vi.mock("#src/services/phaser/notifyPhaser", () => ({ notifyPhaser }));
vi.mock("#src/services/dungeons/item/consumeItem", () => ({ consumeItem }));
vi.mock("#src/services/dungeons/scene/battle/battleStateMachine", () => ({ battleStateMachine: { setState } }));
vi.mock("#src/services/dungeons/item/getActiveItemResolvers", () => ({
  getActiveItemResolvers: () => [{ handleItem: () => StateName.EnemyInput }],
}));

describe(activateItem, () => {
  test("an item that was used tells the waiting battle state once, which moves to the state the resolver named", async () => {
    expect.hasAssertions();

    const scene = {} as unknown as SceneWithPlugins;
    const item: Item = {
      description: "description",
      effect: { type: ItemEffectType.Heal, value: 0 },
      id: ItemId.Potion,
      quantity: 2,
    };
    const monster: Monster = new MonsterModel(MonsterKey.Iguanignite);
    await activateItem(scene, ref(item), ref(monster));

    const onComplete = takeOne(takeOne(notifyPhaser.mock.calls, 0), 4) as () => Promise<void>;

    expect(notifyPhaser).toHaveBeenCalledExactlyOnceWith("useItem", scene, item, monster, onComplete);

    await onComplete();

    expect(setState).toHaveBeenCalledExactlyOnceWith(StateName.EnemyInput);
    expect(consumeItem).toHaveBeenCalledTimes(1);
  });
});

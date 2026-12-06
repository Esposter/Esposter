import type { Item } from "#shared/models/dungeons/item/Item";
import type { Except } from "type-fest";

import { ItemId } from "#shared/generated/tiled/propertyTypes/enum/ItemId";
import { ItemEffectType } from "#shared/models/dungeons/item/ItemEffectType";
import { parseDictionaryToArray } from "#shared/util/object/parseDictionaryToArray";

const POTION_HEAL_VALUE = 30;
const ItemMap = {
  [ItemId.DamagedBall]: {
    description: "A damaged ball that can be used for capturing monsters.",
    effect: { type: ItemEffectType.Capture, value: 1 },
  },
  [ItemId.Potion]: {
    description: `A basic healing item that will heal ${POTION_HEAL_VALUE} HP from a single monster.`,
    effect: { type: ItemEffectType.Heal, value: POTION_HEAL_VALUE },
  },
} as const satisfies Record<ItemId, Except<Item, "id" | "quantity">>;

export const items: Except<Item, "quantity">[] = parseDictionaryToArray(ItemMap);

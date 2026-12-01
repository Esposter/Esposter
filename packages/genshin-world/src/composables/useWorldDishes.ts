import type { ScreenRecords } from "#src/models/screen/ScreenRecords";
import type { Ref } from "vue";

import { computed } from "vue";

// The dishes' uses, each by the item id its dish is eaten from, as the bag reads them once the dishes are read as it
// Opens
export const useWorldDishes = ({ dishes }: { dishes: Readonly<Ref<ScreenRecords["dishes"] | undefined>> }) => {
  const itemIdDishUseMap = computed(
    () => new Map(Object.entries(dishes.value ?? {}).map(([itemId, dishUse]) => [Number(itemId), dishUse])),
  );
  return { itemIdDishUseMap };
};

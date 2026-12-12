import type { Interactable } from "#src/models/interaction/Interactable";
import type { ShrineKeySource } from "#src/models/puzzle/ShrineKeySource";

import { InteractionDispatchOrder } from "#src/models/interaction/InteractionDispatchOrder";
import { takeItemCounts } from "#src/services/inventory/takeItemCounts";
import { findShrineKeySource } from "#src/services/puzzle/findShrineKeySource";
import { openShrineOfDepths } from "#src/services/puzzle/openShrineOfDepths";
import { useWorldInteractionStore } from "#src/store/session/interaction";
import { useWorldSessionStore } from "#src/store/session/session";
import { useWorldGroundStore } from "#src/store/world/ground";
import { useWorldPuzzlesStore } from "#src/store/world/puzzles";
import { InteractionKind } from "genshin-interface";
import { GameTextKey } from "genshin-text";
import { storeToRefs } from "pinia";
import { computed } from "vue";

// Each shut shrine is offered on the ground beneath its point while the bag holds a key of its region. Opening it
// Spends one such key from the bag and opens the shrine with it, and a shrine no key of its region is held for is
// Offered nothing
export const useWorldShrines = ({ shrineKeySources }: { shrineKeySources: readonly ShrineKeySource[] }) => {
  const worldPuzzlesStore = useWorldPuzzlesStore();
  const { shrineMarkers } = storeToRefs(worldPuzzlesStore);
  const worldGroundStore = useWorldGroundStore();
  const { getGroundHeight } = worldGroundStore;
  const worldInteractionStore = useWorldInteractionStore();
  const { register: registerInteraction } = worldInteractionStore;
  const worldSessionStore = useWorldSessionStore();
  const { inventory } = storeToRefs(worldSessionStore);
  const { setInventory } = worldSessionStore;
  const shrineInteractables = computed<Interactable[]>(() =>
    shrineMarkers.value.flatMap(({ id, position: { x, z }, shrine }): Interactable[] => {
      if (shrine.isOpen || !findShrineKeySource(shrineKeySources, shrine.region, inventory.value.items)) return [];
      const name = worldSessionStore.gameText[GameTextKey.ShrineOfDepths] ?? "";
      return [{ id, kind: InteractionKind.Open, name, position: { x, y: getGroundHeight(x, z), z } }];
    }),
  );
  const openShrineById = (shrineId: string) => {
    const marker = shrineMarkers.value.find(({ id }) => id === shrineId);
    if (!marker || marker.shrine.isOpen) return;
    const keySource = findShrineKeySource(shrineKeySources, marker.shrine.region, inventory.value.items);
    if (!keySource) return;
    setInventory({
      ...inventory.value,
      items: takeItemCounts(inventory.value.items, [{ count: 1, id: keySource.keyItemId }], 1),
    });
    openShrineOfDepths(marker.shrine, keySource.keyRegion);
  };
  // A shrine is an open prompt that the chests' catch-all would also take, so the shrine's entry is ordered ahead of it
  registerInteraction({
    kind: InteractionKind.Open,
    matches: ({ id }) => shrineMarkers.value.some((marker) => marker.id === id),
    order: InteractionDispatchOrder.OpenShrine,
    run: ({ id }) => {
      openShrineById(id);
    },
  });
  return { openShrineById, shrineInteractables };
};

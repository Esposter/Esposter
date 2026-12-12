import type { OfferingProgressSave } from "#src/models/offering/OfferingProgressSave";
import type { OfferingLandmark } from "#src/models/world/OfferingLandmark";
import type { WorldDrop } from "#src/models/world/WorldDrop";
import type { Ref, ShallowRef } from "vue";

import { AchievementEventKind } from "#src/models/achievement/AchievementEventKind";
import { InteractionDispatchOrder } from "#src/models/interaction/InteractionDispatchOrder";
import { OfferingKind } from "#src/models/offering/OfferingKind";
import { computeOfferingInteractables } from "#src/services/offering/computeOfferingInteractables";
import { FROSTBEARING_TREE_OFFERING_ID } from "#src/services/offering/constants";
import { getOfferingProgress } from "#src/services/offering/getOfferingProgress";
import { offerBagItems } from "#src/services/offering/offerBagItems";
import { readOfferingLevels } from "#src/services/offering/readOfferingLevels";
import { useWorldPickupsStore } from "#src/store/gathering/pickups";
import { useWorldAdventureRankStore } from "#src/store/progression/adventureRank";
import { useWorldInteractionStore } from "#src/store/session/interaction";
import { useWorldSessionStore } from "#src/store/session/session";
import { useWorldTablesStore } from "#src/store/session/tables";
import { useWorldGroundStore } from "#src/store/world/ground";
import { getResultAsync, getSynchronizedFunction } from "@esposter/shared";
import { InteractionKind } from "genshin-interface";
import { storeToRefs } from "pinia";
import { computed } from "vue";

// Each offering in the world is offered to on the key: every offering item the bag holds is offered to it at once, its
// Levels reached, their Adventure EXP gained at the Adventure Rank and their other rewards paid in, what the bag has no
// Room for dropped at the offering as a pick up, and the held counts and level it keeps by its kind are the progress
// The save holds. Its levels are read from the game's table as an offer is made rather than with the world, and the bag
// Is read once they have arrived, so an offer made while another's levels are still arriving offers the bag that one
// Left
export const useWorldOfferings = ({
  offeringLandmarks,
  offeringProgressMap,
}: {
  offeringLandmarks: Readonly<Ref<OfferingLandmark[]>>;
  offeringProgressMap: ShallowRef<ReadonlyMap<string, OfferingProgressSave>>;
}) => {
  const worldTablesStore = useWorldTablesStore();
  const worldGroundStore = useWorldGroundStore();
  const { getGroundHeight } = worldGroundStore;
  const worldInteractionStore = useWorldInteractionStore();
  const { register: registerInteraction } = worldInteractionStore;
  const worldPickupsStore = useWorldPickupsStore();
  const { placeWorldDrops } = worldPickupsStore;
  const worldAdventureRankStore = useWorldAdventureRankStore();
  const { gainWorldAdventureExp } = worldAdventureRankStore;
  const worldSessionStore = useWorldSessionStore();
  const { inventory, wallet } = storeToRefs(worldSessionStore);
  const { events, getGeneration, setInventory, setWallet } = worldSessionStore;
  // Each offering in reach is a prompt on the ground beneath its point, named by its kind
  const offeringInteractables = computed(() =>
    computeOfferingInteractables(offeringLandmarks.value, worldTablesStore.gameText, getGroundHeight),
  );
  // Levels that fail to arrive are logged and the bag is left as it was
  const offerOffering = (offeringKind: OfferingKind, source: Pick<WorldDrop, "id" | "position">) => {
    const startedGeneration = getGeneration();
    return getResultAsync(() => readOfferingLevels(worldTablesStore.gameDataBaseUrl, offeringKind)).match(
      (levels) => {
        // An offer whose levels arrive after its session has stopped offers nothing, since the stores it writes outlive
        // The session and the next one reads them
        if (startedGeneration !== getGeneration()) return;
        const progress = getOfferingProgress(offeringProgressMap.value, offeringKind);
        const offer = offerBagItems(
          inventory.value,
          wallet.value,
          { ...progress, levels },
          worldTablesStore.nameText,
          worldTablesStore.materialDataMap,
          worldTablesStore.itemRooms,
        );
        setInventory(offer.inventory);
        setWallet(offer.wallet);
        gainWorldAdventureExp(offer.adventureExp);
        placeWorldDrops(source, offer.overflowItems);
        offeringProgressMap.value = new Map([
          ...offeringProgressMap.value,
          [offeringKind, { heldCounts: offer.progress.heldCounts, level: offer.progress.level }],
        ]);
        // The Frostbearing Tree's level reached is one doing, its quantity the level, which a level trigger reads
        // Against its own. The other offerings' game ids are not published with their places, so their levels reach no
        // Trigger yet
        if (offeringKind === OfferingKind.FrostbearingTree && offer.progress.level > progress.level)
          events.emit("achievementEvents", [
            {
              kind: AchievementEventKind.OfferingLevelReached,
              quantity: offer.progress.level,
              targetId: String(FROSTBEARING_TREE_OFFERING_ID),
            },
          ]);
      },
      (error) => {
        console.error(error);
      },
    );
  };
  // The frostbearing tree's place and each offering landmark are offered to from their prompts, the tree's first
  registerInteraction({
    kind: InteractionKind.Activate,
    matches: ({ id }) => worldTablesStore.frostbearingTreePlaces.find((place) => place.id === id),
    order: InteractionDispatchOrder.ActivateFrostbearingTree,
    run: (_interactable, frostbearingTreePlace) => {
      getSynchronizedFunction(() => offerOffering(OfferingKind.FrostbearingTree, frostbearingTreePlace))();
    },
  });
  registerInteraction({
    kind: InteractionKind.Activate,
    matches: ({ id }) => offeringLandmarks.value.find((landmark) => landmark.id === id),
    order: InteractionDispatchOrder.ActivateOfferingLandmark,
    run: (_interactable, offeringLandmark) => {
      getSynchronizedFunction(() => offerOffering(offeringLandmark.offeringKind, offeringLandmark))();
    },
  });
  return { offeringInteractables, offerOffering };
};

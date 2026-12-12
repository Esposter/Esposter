import type { GadgetRow } from "#src/models/gadget/GadgetRow";
import type { HomeRealmToggleOptions } from "#src/models/home/HomeRealmToggleOptions";
import type { HomeRealmVisit } from "#src/models/home/HomeRealmVisit";
import type { WorldJumpPose } from "#src/models/world/WorldJumpPose";
import type { Object3D } from "three";

import { InteractionDispatchOrder } from "#src/models/interaction/InteractionDispatchOrder";
import { ScreenKind } from "#src/models/screen/ScreenKind";
import { computeHomeRealmVisit } from "#src/services/home/computeHomeRealmVisit";
import {
  HOME_POT_GADGET_ID,
  HOME_REALM_SPAWN,
  HOME_STAND_IN_POT_REGION_ID,
  HOME_TUBBY_NPC_ID,
} from "#src/services/home/constants";
import { leaveHomeRealm } from "#src/services/home/leaveHomeRealm";
import { placeHomePot } from "#src/services/home/placeHomePot";
import { VendorShopIdMap } from "#src/services/shop/VendorShopIdMap";
import { useWorldShopStore } from "#src/store/economy/shop";
import { useWorldReputationStore } from "#src/store/progression/reputation";
import { useWorldInteractionStore } from "#src/store/session/interaction";
import { useWorldScreenStore } from "#src/store/session/screen";
import { useWorldGroundStore } from "#src/store/world/ground";
import { useWorldMapStore } from "#src/store/world/map";
import { InteractionKind } from "genshin-interface";
import { storeToRefs } from "pinia";
import { shallowRef } from "vue";

// The Serenitea Pot on the open world and the realm the player goes into from it
export const useWorldHomeRealm = ({ characterBody }: { characterBody: Object3D }) => {
  const worldGroundStore = useWorldGroundStore();
  const { getGroundHeight: getWorldGroundHeight } = worldGroundStore;
  const worldInteractionStore = useWorldInteractionStore();
  const { register: registerInteraction } = worldInteractionStore;
  const worldMapStore = useWorldMapStore();
  const { jumpTo: jumpWorldTo } = worldMapStore;
  const worldReputationStore = useWorldReputationStore();
  const { reputation, reputationLevel } = storeToRefs(worldReputationStore);
  const worldScreenStore = useWorldScreenStore();
  const { screenKind } = storeToRefs(worldScreenStore);
  const worldShopStore = useWorldShopStore();
  const { setShopId } = worldShopStore;
  // The realm the player is in, once they have gone into it from the pot: the place they went in from. While it is set
  // The realm's island is shown in place of the world, and the world's ground gives way to the realm's flat ground
  const homeRealmVisit = shallowRef<HomeRealmVisit>();
  // The point the Serenitea Pot is set down at in the open world, from the gadget slot at the player's feet. The save
  // Does not hold it yet, so it lasts for the session
  const homePotPoint = shallowRef<{ x: number; z: number }>();
  // The pot used from the gadget slot is set down at the player's feet, unless the open world already holds one
  const placeUsedGadget = (usedGadget: GadgetRow | undefined, feet: { x: number; z: number }) => {
    if (usedGadget?.id === HOME_POT_GADGET_ID && !homeRealmVisit.value)
      homePotPoint.value = placeHomePot(usedGadget, homePotPoint.value, feet);
  };
  // The realm is left to the place the player went in from, by the gadget or a teleport, so a teleport's own
  // Destination never takes them elsewhere
  const leaveRealm = (visit: HomeRealmVisit, jumpTo: (pose: WorldJumpPose) => void) => {
    jumpTo(leaveHomeRealm(visit).pose);
    homeRealmVisit.value = undefined;
  };
  // The pot's gadget takes the player into the realm from where they stand, and out of it to the place they went in
  // From
  const toggleHomeRealm = ({ getGroundHeight, jumpTo, standing }: HomeRealmToggleOptions) => {
    if (homeRealmVisit.value) leaveRealm(homeRealmVisit.value, jumpTo);
    else {
      homeRealmVisit.value = computeHomeRealmVisit(
        standing,
        getGroundHeight(standing.position.x, standing.position.z),
        HOME_STAND_IN_POT_REGION_ID,
      );
      jumpTo(HOME_REALM_SPAWN);
    }
  };
  // A teleport in the open world leaves the realm in place of its destination, and goes where it was sent outside it
  const teleport = (pose: WorldJumpPose, jumpTo: (pose: WorldJumpPose) => void) => {
    if (homeRealmVisit.value) leaveRealm(homeRealmVisit.value, jumpTo);
    else jumpTo(pose);
  };
  // The pot's prompt takes the player into the realm from where they stand, and the Tubby's talk opens his shop
  registerInteraction({
    kind: InteractionKind.Activate,
    matches: ({ id }) => id === String(HOME_POT_GADGET_ID),
    order: InteractionDispatchOrder.ActivateHomePot,
    run: () => {
      toggleHomeRealm({
        getGroundHeight: getWorldGroundHeight,
        jumpTo: jumpWorldTo,
        standing: { position: characterBody.position, yaw: characterBody.rotation.y },
      });
    },
  });
  registerInteraction({
    kind: InteractionKind.Talk,
    matches: ({ id }) => id === String(HOME_TUBBY_NPC_ID),
    order: InteractionDispatchOrder.TalkHomeTubby,
    run: () => {
      setShopId(VendorShopIdMap[String(HOME_TUBBY_NPC_ID)] ?? 0);
      reputationLevel.value = reputation.value.level;
      screenKind.value = ScreenKind.Shop;
    },
  });
  return { homePotPoint, homeRealmVisit, placeUsedGadget, teleport, toggleHomeRealm };
};

import type { Interactable } from "#src/models/interaction/Interactable";
import type { WorldInteractionDispatchOptions } from "#src/models/interaction/WorldInteractionDispatchOptions";

import { OfferingKind } from "#src/models/offering/OfferingKind";
import { ScreenKind } from "#src/models/screen/ScreenKind";
import { WorldFrameSlot } from "#src/models/world/WorldFrameSlot";
import { getViewpointInteractableId } from "#src/services/archive/getViewpointInteractableId";
import { COOKING_PROCESSING_INTERACTABLE_ID, COOKING_STOVE_INTERACTABLE_ID } from "#src/services/cooking/constants";
import { listOpenCookingRecipes } from "#src/services/cooking/listOpenCookingRecipes";
import { getTalkScreenKind } from "#src/services/dialogue/getTalkScreenKind";
import { getTalkVendorShopId } from "#src/services/dialogue/getTalkVendorShopId";
import { DOMAIN_LEAVE_INTERACTABLE_ID, DOMAIN_TREE_INTERACTABLE_ID } from "#src/services/domains/constants";
import { checkIsExpeditionTalk } from "#src/services/expedition/checkIsExpeditionTalk";
import { FORGE_INTERACTABLE_ID } from "#src/services/forging/constants";
import { HOME_POT_GADGET_ID, HOME_TUBBY_NPC_ID } from "#src/services/home/constants";
import { getOfferingProgress } from "#src/services/offering/getOfferingProgress";
import { checkIsVendorHourOpen } from "#src/services/shop/checkIsVendorHourOpen";
import { checkIsVendorShopOpen } from "#src/services/shop/checkIsVendorShopOpen";
import { VendorShopIdMap } from "#src/services/shop/VendorShopIdMap";
import { ABYSS_ENTRANCE_INTERACTABLE_ID } from "#src/services/spiralAbyss/constants";
import { OCULUS_REGION_ID } from "#src/services/statue/constants";
import { getStatueRegionId } from "#src/services/statue/getStatueRegionId";
import { useWorldAdventureRankStore } from "#src/store/adventureRank";
import { useWorldArchiveStore } from "#src/store/archive";
import { useWorldChestsStore } from "#src/store/chests";
import { useWorldCookingStore } from "#src/store/cooking";
import { useWorldForgeStore } from "#src/store/forge";
import { useWorldFrameStore } from "#src/store/frame";
import { useWorldGroundStore } from "#src/store/ground";
import { useWorldMapStore } from "#src/store/map";
import { useWorldPartyStore } from "#src/store/party";
import { useWorldPickupsStore } from "#src/store/pickups";
import { useWorldPuzzlesStore } from "#src/store/puzzles";
import { useWorldReputationStore } from "#src/store/reputation";
import { useWorldRestorativePowerStore } from "#src/store/restorativePower";
import { useWorldScreenStore } from "#src/store/screen";
import { useWorldSessionStore } from "#src/store/session";
import { useWorldShopStore } from "#src/store/shop";
import { useWorldStatuesStore } from "#src/store/statues";
import { InteractionKind } from "genshin-interface";
import { storeToRefs } from "pinia";

// What using the interactable the player is prompted on does: the open world's pickups, chests, claims and landmarks
// Run their feature's action, and a stove, a forge, a domain, the Abyss, a shop, a fishing point or a talk opens
// Its screen. The branches are tried in order, so a kind's more specific cases come before its general one
export const useWorldInteractionDispatch = ({
  characterBody,
  checkIsFishingPoint,
  claimKatheryneBonus,
  frostbearingTreeLevels,
  frostbearingTreePlaces,
  getGameClockMinutes,
  getMemberMaxHealth,
  getResidents,
  getTalkDuelGameId,
  grantRewards,
  inputState,
  interactionPrompts,
  offeringLandmarks,
  offeringProgressMap,
  offerOffering,
  openAbyssEntrance,
  openDomain,
  openDomainTreeClaim,
  openFishingPoint,
  openOutcropClaim,
  openShrineById,
  openTrounceBlossomClaim,
  random,
  readInteraction,
  talk,
  talkDuelGameId,
  talkMap,
  toggleHomeRealm,
  trounceBlossoms,
  unlockedDomainEntrances,
}: WorldInteractionDispatchOptions) => {
  const worldFrameStore = useWorldFrameStore();
  const { register } = worldFrameStore;
  const worldPartyStore = useWorldPartyStore();
  const { party } = worldPartyStore;
  const worldRestorativePowerStore = useWorldRestorativePowerStore();
  const { stepAutoRecover } = worldRestorativePowerStore;
  const worldGroundStore = useWorldGroundStore();
  const { getGroundHeight } = worldGroundStore;
  const worldScreenStore = useWorldScreenStore();
  const { screenKind } = storeToRefs(worldScreenStore);
  const { checkIsWorldInPlay } = worldScreenStore;
  const worldChestsStore = useWorldChestsStore();
  const { digChestById, openChestById } = worldChestsStore;
  const worldCookingStore = useWorldCookingStore();
  const { cookingProgress, cookingRecipe, cookingRecipes, openCookingRecipes } = storeToRefs(worldCookingStore);
  const worldPuzzlesStore = useWorldPuzzlesStore();
  const { shrineMarkers } = storeToRefs(worldPuzzlesStore);
  const worldPickupsStore = useWorldPickupsStore();
  const { materialSources, worldDrops } = storeToRefs(worldPickupsStore);
  const { pickUpGatheringPlace, pickUpMaterialSourcePlace, pickUpWorldDrop } = worldPickupsStore;
  const worldArchiveStore = useWorldArchiveStore();
  const { offeredViewpoints } = storeToRefs(worldArchiveStore);
  const { viewViewpoint } = worldArchiveStore;
  const worldReputationStore = useWorldReputationStore();
  const { reputation, reputationLevel } = storeToRefs(worldReputationStore);
  const { drawReputationOffer } = worldReputationStore;
  const worldStatuesStore = useWorldStatuesStore();
  const { collectOculus, findTouchedOculus, openWorship, resonateStatue } = worldStatuesStore;
  const worldMapStore = useWorldMapStore();
  const { unlockedLandmarkIds } = storeToRefs(worldMapStore);
  const { activateLandmark, jumpTo } = worldMapStore;
  const worldAdventureRankStore = useWorldAdventureRankStore();
  const { claimKatheryneRewards } = worldAdventureRankStore;
  const worldSessionStore = useWorldSessionStore();
  const { getWorldNow } = worldSessionStore;
  const worldShopStore = useWorldShopStore();
  const { setShopId } = worldShopStore;
  const worldForgeStore = useWorldForgeStore();
  const { setForgeNow } = worldForgeStore;
  // A talk opens the screen its resident's talk is, and Katheryne's opens the expedition screen in place of the talk
  // Once she stands in the world
  const openTalk = (talkId: string) => {
    talk.value = talkMap.value.get(talkId);
    talkDuelGameId.value = getTalkDuelGameId(talkId);
    screenKind.value = getTalkScreenKind(talkId, getResidents());
    if (checkIsExpeditionTalk(talkId, getResidents())) {
      grantRewards(claimKatheryneRewards());
      claimKatheryneBonus();
      screenKind.value = ScreenKind.Expedition;
    }
    const vendorShopId = getTalkVendorShopId(talkId, getResidents()) ?? 0;
    setShopId(vendorShopId);
    // A Souvenir Shop stays closed until its region's offering is at its last level, a day vendor's outside their
    // Hours, and no shop opens before the world's clock is read, so its talk is a dialogue until then
    const gameClockMinutes = getGameClockMinutes();
    if (
      screenKind.value === ScreenKind.Shop &&
      (!checkIsVendorShopOpen(
        vendorShopId,
        getOfferingProgress(offeringProgressMap.value, OfferingKind.FrostbearingTree).level,
        frostbearingTreeLevels,
      ) ||
        gameClockMinutes === undefined ||
        !checkIsVendorHourOpen(vendorShopId, gameClockMinutes))
    )
      screenKind.value = ScreenKind.Dialogue;
    reputationLevel.value = reputation.value.level;
    if (screenKind.value === ScreenKind.Reputation) drawReputationOffer();
  };
  const dispatchInteraction = (interactable: Interactable | undefined) => {
    const worldDrop = worldDrops.value.find(({ id }) => id === interactable?.id);
    const materialSource = materialSources.value.find(({ id }) => id === interactable?.id);
    const frostbearingTreePlace = frostbearingTreePlaces.find(({ id }) => id === interactable?.id);
    const offeringLandmark = offeringLandmarks.value.find(({ id }) => id === interactable?.id);
    const offeredViewpoint = offeredViewpoints.value.find(
      ({ id }) => getViewpointInteractableId(id) === interactable?.id,
    );
    const domainEntranceLandmark = unlockedDomainEntrances.value.find(({ id }) => id === interactable?.id);
    if (interactable?.kind === InteractionKind.PickUp && worldDrop) pickUpWorldDrop(worldDrop);
    else if (interactable?.kind === InteractionKind.PickUp && materialSource)
      pickUpMaterialSourcePlace(materialSource.id);
    else if (interactable?.kind === InteractionKind.PickUp) pickUpGatheringPlace(interactable.id);
    else if (
      interactable?.kind === InteractionKind.Open &&
      shrineMarkers.value.some(({ id }) => id === interactable.id)
    )
      openShrineById(interactable.id);
    else if (interactable?.kind === InteractionKind.Open) openChestById(interactable.id, random);
    else if (interactable?.kind === InteractionKind.Claim && trounceBlossoms.value.has(interactable.id))
      openTrounceBlossomClaim(interactable.id, getWorldNow());
    else if (interactable?.kind === InteractionKind.Claim) openOutcropClaim(Number(interactable.id), getWorldNow());
    else if (interactable?.kind === InteractionKind.Dig) digChestById(interactable.id);
    else if (interactable?.kind === InteractionKind.Activate && frostbearingTreePlace)
      offerOffering(OfferingKind.FrostbearingTree, frostbearingTreePlace);
    else if (interactable?.kind === InteractionKind.Activate && offeringLandmark)
      offerOffering(offeringLandmark.offeringKind, offeringLandmark);
    else if (interactable?.kind === InteractionKind.Activate && offeredViewpoint) viewViewpoint(offeredViewpoint.id);
    else if (interactable?.kind === InteractionKind.Activate && interactable.id === COOKING_STOVE_INTERACTABLE_ID) {
      openCookingRecipes.value = listOpenCookingRecipes(cookingRecipes.value, cookingProgress.value);
      cookingRecipe.value = openCookingRecipes.value[0];
      if (cookingRecipe.value) screenKind.value = ScreenKind.Cooking;
    } else if (
      interactable?.kind === InteractionKind.Activate &&
      interactable.id === COOKING_PROCESSING_INTERACTABLE_ID
    )
      screenKind.value = ScreenKind.Processing;
    else if (
      interactable?.kind === InteractionKind.Activate &&
      unlockedLandmarkIds.value.has(interactable.id) &&
      getStatueRegionId(interactable.id) !== undefined
    )
      openWorship(interactable.id);
    else if (interactable?.kind === InteractionKind.Activate && interactable.id === DOMAIN_LEAVE_INTERACTABLE_ID)
      screenKind.value = ScreenKind.Domain;
    else if (interactable?.kind === InteractionKind.Activate && interactable.id === DOMAIN_TREE_INTERACTABLE_ID)
      openDomainTreeClaim(getWorldNow());
    else if (interactable?.kind === InteractionKind.Activate && domainEntranceLandmark) {
      openDomain(domainEntranceLandmark);
      screenKind.value = ScreenKind.Domain;
    } else if (interactable?.kind === InteractionKind.Activate && interactable.id === ABYSS_ENTRANCE_INTERACTABLE_ID) {
      openAbyssEntrance();
      screenKind.value = ScreenKind.SpiralAbyss;
    } else if (interactable?.kind === InteractionKind.Activate && interactable.id === String(HOME_POT_GADGET_ID))
      toggleHomeRealm({
        getGroundHeight,
        jumpTo,
        standing: { position: characterBody.position, yaw: characterBody.rotation.y },
      });
    else if (interactable?.kind === InteractionKind.Talk && interactable.id === String(HOME_TUBBY_NPC_ID)) {
      setShopId(VendorShopIdMap[String(HOME_TUBBY_NPC_ID)] ?? 0);
      reputationLevel.value = reputation.value.level;
      screenKind.value = ScreenKind.Shop;
    } else if (interactable?.kind === InteractionKind.Activate) {
      activateLandmark(interactable.id);
      resonateStatue(interactable.id);
    } else if (interactable?.kind === InteractionKind.Use && checkIsFishingPoint(interactable.id)) {
      openFishingPoint(interactable.id);
      screenKind.value = ScreenKind.Fishing;
    } else if (interactable?.id === FORGE_INTERACTABLE_ID) {
      setForgeNow(getWorldNow());
      screenKind.value = ScreenKind.Forge;
    } else if (interactable?.kind === InteractionKind.Use) screenKind.value = ScreenKind.Crafting;
    else if (interactable?.kind === InteractionKind.Talk) openTalk(interactable.id);
  };
  // The player's reach in the world, read once a frame: the Oculus the body touches is collected, the statue in reach
  // Restores the party, and the interactable the prompts select is dispatched last, as it may open a screen
  const stepInteraction = (deltaSeconds: number) => {
    const interactable = readInteraction(inputState, deltaSeconds);
    const touchedOculus = findTouchedOculus();
    if (touchedOculus) collectOculus(OCULUS_REGION_ID, touchedOculus);
    const isNearStatue = interactionPrompts.value.interactables.some(
      ({ id, kind }) =>
        kind === InteractionKind.Activate && unlockedLandmarkIds.value.has(id) && getStatueRegionId(id) !== undefined,
    );
    stepAutoRecover({ deltaSeconds, getMaxHealth: getMemberMaxHealth, isNearStatue, party });
    dispatchInteraction(interactable);
  };
  register(WorldFrameSlot.Interaction, ({ delta }) => {
    if (checkIsWorldInPlay()) stepInteraction(delta);
  });
};

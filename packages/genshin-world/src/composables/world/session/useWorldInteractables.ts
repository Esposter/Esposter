import type { Interactable } from "#src/models/interaction/Interactable";
import type { WorldInteractablesOptions } from "#src/models/interaction/WorldInteractablesOptions";
import type { JumpLandmark } from "#src/services/world/JumpLandmark";

import { useInteraction } from "#src/composables/useInteraction";
import { WorldFrameSlot } from "#src/models/world/WorldFrameSlot";
import { computeViewpointInteractables } from "#src/services/archive/computeViewpointInteractables";
import { computeCookingStoveInteractables } from "#src/services/cooking/computeCookingStoveInteractables";
import { CRAFTING_BENCH_INTERACTABLE_ID } from "#src/services/crafting/constants";
import {
  DOMAIN_ARENA_PROMPT_OFFSET,
  DOMAIN_LEAVE_INTERACTABLE_ID,
  DOMAIN_TREE_INTERACTABLE_ID,
} from "#src/services/domains/constants";
import { computeFishingInteractables } from "#src/services/fishing/computeFishingInteractables";
import { FORGE_INTERACTABLE_ID } from "#src/services/forging/constants";
import { computeHomePotInteractable } from "#src/services/home/computeHomePotInteractable";
import { computeHomeRealmInteractables } from "#src/services/home/computeHomeRealmInteractables";
import { computePlaceInteractables } from "#src/services/interaction/computePlaceInteractables";
import { computeJumpLandmarkTextKey } from "#src/services/map/computeJumpLandmarkTextKey";
import { tapActionKey } from "#src/services/shared/tapActionKey";
import { ABYSS_ENTRANCE_INTERACTABLE_ID, ABYSS_ENTRANCE_POSITION } from "#src/services/spiralAbyss/constants";
import { computeStatueInteractables } from "#src/services/statue/computeStatueInteractables";
import { getStatueRegionId } from "#src/services/statue/getStatueRegionId";
import { useWorldCookingStore } from "#src/store/economy/cooking";
import { useWorldChestsStore } from "#src/store/gathering/chests";
import { useWorldPickupsStore } from "#src/store/gathering/pickups";
import { useWorldArchiveStore } from "#src/store/progression/archive";
import { useWorldPartyStore } from "#src/store/progression/party";
import { useWorldFrameStore } from "#src/store/session/frame";
import { useWorldInteractionStore } from "#src/store/session/interaction";
import { useWorldScreenStore } from "#src/store/session/screen";
import { useWorldTablesStore } from "#src/store/session/tables";
import { useWorldGroundStore } from "#src/store/world/ground";
import { useWorldMapStore } from "#src/store/world/map";
import { useWorldRestorativePowerStore } from "#src/store/world/restorativePower";
import { useWorldStatuesStore } from "#src/store/world/statues";
import { InputAction } from "genshin-engine";
import { InteractionKind } from "genshin-interface";
import { GameTextKey } from "genshin-text";
import { storeToRefs } from "pinia";
import { computed } from "vue";

// Every prompt the world offers, joined from the sources that hold them and read beside the character's body: what is
// In reach is listed, selected and acted on as the key is pressed. Each prompt stands on the ground beneath its point,
// And a landmark's at the landmark's own height over that ground
export const useWorldInteractables = ({
  blacksmithPlace,
  characterBody,
  domainArena,
  fishingPointPlaces,
  frostbearingTreePlaces,
  getMemberMaxHealth,
  homePotPoint,
  homeRealmVisit,
  input,
  inputState,
  isDomainTreeRaised,
  isFishingOpen,
  offeringInteractables,
  outcropInteractables,
  residentInteractables,
  shrineInteractables,
  trounceBlossomInteractables,
  unlockedDomainEntrances,
}: WorldInteractablesOptions) => {
  const worldGroundStore = useWorldGroundStore();
  const { getGroundHeight } = worldGroundStore;
  const worldChestsStore = useWorldChestsStore();
  const worldCookingStore = useWorldCookingStore();
  const { chestInteractables } = storeToRefs(worldChestsStore);
  const worldPickupsStore = useWorldPickupsStore();
  const { pickUpInteractables } = storeToRefs(worldPickupsStore);
  const worldArchiveStore = useWorldArchiveStore();
  const { archiveData, offeredViewpoints, viewpointPlaceMap } = storeToRefs(worldArchiveStore);
  const worldMapStore = useWorldMapStore();
  const { lockedJumpLandmarks, unlockedLandmarkIds, unlockedLandmarks } = storeToRefs(worldMapStore);
  const worldTablesStore = useWorldTablesStore();
  // The arena's leave prompt, and the Petrified Tree's prompt once a clear has raised it, both beside the arena's
  // Centre
  const domainArenaInteractables = computed<Interactable[]>(() => {
    if (!domainArena.value) return [];
    const { x, z } = domainArena.value.center;
    const y = getGroundHeight(x, z);
    return [
      {
        id: DOMAIN_LEAVE_INTERACTABLE_ID,
        kind: InteractionKind.Activate,
        name: worldTablesStore.gameText[GameTextKey.DomainLeave],
        position: { x: x - DOMAIN_ARENA_PROMPT_OFFSET, y, z },
      },
      ...(isDomainTreeRaised.value
        ? [
            {
              id: DOMAIN_TREE_INTERACTABLE_ID,
              kind: InteractionKind.Activate,
              name: worldTablesStore.gameText[GameTextKey.PetrifiedTree],
              position: { x: x + DOMAIN_ARENA_PROMPT_OFFSET, y, z },
            },
          ]
        : []),
    ];
  });
  // The offered viewpoints, each a prompt on the ground beneath its place, named by its own name in the reader's
  // Language
  const viewpointInteractables = computed<Interactable[]>(() =>
    archiveData.value
      ? computeViewpointInteractables(
          offeredViewpoints.value,
          viewpointPlaceMap.value,
          archiveData.value.textMap,
          getGroundHeight,
        )
      : [],
  );
  const interactables = computed<Interactable[]>(() => {
    if (homeRealmVisit.value) return computeHomeRealmInteractables(worldTablesStore.gameText);
    // A locked landmark is resonated with on the key where it stands, named by the game's text for its kind. A thing of
    // The world's own placing stands on the ground
    const toLandmarkInteractable = (
      {
        heightOffset = 0,
        id,
        position: { x, z },
      }: Partial<Pick<JumpLandmark, "heightOffset">> & Pick<JumpLandmark, "id" | "position">,
      textKey: GameTextKey,
    ): Interactable => ({
      id,
      kind: InteractionKind.Activate,
      name: worldTablesStore.gameText[textKey],
      position: { x, y: getGroundHeight(x, z) + heightOffset, z },
    });
    // The Spiral Abyss's entrance is offered on the key as the Moon Spire's, standing provisionally at the centre of
    // Cape Oath
    const abyssEntrance = toLandmarkInteractable(
      { id: ABYSS_ENTRANCE_INTERACTABLE_ID, position: ABYSS_ENTRANCE_POSITION },
      GameTextKey.AbyssMoonSpire,
    );
    // Each Frostbearing Tree is named by its game text and offered to on the key, so its row is an activation like a
    // Statue's
    const frostbearingTrees = frostbearingTreePlaces.map((place) =>
      toLandmarkInteractable(place, GameTextKey.FrostbearingTree),
    );
    return [
      ...pickUpInteractables.value,
      ...residentInteractables.value,
      ...chestInteractables.value,
      ...shrineInteractables.value,
      ...outcropInteractables.value,
      ...trounceBlossomInteractables.value,
      ...frostbearingTrees,
      ...offeringInteractables.value,
      ...viewpointInteractables.value,
      abyssEntrance,
      ...computeStatueInteractables(
        unlockedLandmarks.value,
        worldTablesStore.gameText[GameTextKey.StatueWorship],
        getGroundHeight,
      ),
      ...lockedJumpLandmarks.value.map((landmark) =>
        toLandmarkInteractable(landmark, computeJumpLandmarkTextKey(landmark)),
      ),
      // An unlocked domain entrance is entered on the key, its screen opened with its levels
      ...unlockedDomainEntrances.value.map((landmark) => toLandmarkInteractable(landmark, GameTextKey.DomainEnter)),
      ...domainArenaInteractables.value,
      ...computePlaceInteractables(
        CRAFTING_BENCH_INTERACTABLE_ID,
        worldTablesStore.craftingBenchPlace,
        worldTablesStore.gameText[GameTextKey.CraftingTitle],
        getGroundHeight,
      ),
      ...computeCookingStoveInteractables(
        worldCookingStore.cookingStovePlace,
        {
          cooking: worldTablesStore.gameText[GameTextKey.CookingTitle],
          processing: worldTablesStore.gameText[GameTextKey.ProcessingStart],
        },
        getGroundHeight,
      ),
      ...computePlaceInteractables(
        FORGE_INTERACTABLE_ID,
        blacksmithPlace.value,
        worldTablesStore.gameText[GameTextKey.ForgeTitle],
        getGroundHeight,
      ),
      ...computeFishingInteractables({
        fishingPoints: fishingPointPlaces.value,
        gameText: worldTablesStore.gameText,
        getHeight: getGroundHeight,
        isFishingOpen: isFishingOpen.value,
      }),
      ...(homePotPoint.value
        ? [computeHomePotInteractable(worldTablesStore.gameText, homePotPoint.value, getGroundHeight)]
        : []),
    ];
  });
  const interaction = useInteraction(() => interactables.value, characterBody);
  // A prompt's row pressed itself, by a tap or a click with the cursor shown: it is selected and Interact tapped
  const pressInteractable = (id: string) => {
    interaction.selectInteractable(id);
    tapActionKey(input, InputAction.Interact);
  };
  const { interactionPrompts, readInteraction } = interaction;
  const worldFrameStore = useWorldFrameStore();
  const { register } = worldFrameStore;
  const worldInteractionStore = useWorldInteractionStore();
  const { dispatchInteraction } = worldInteractionStore;
  const worldPartyStore = useWorldPartyStore();
  const { party } = worldPartyStore;
  const worldRestorativePowerStore = useWorldRestorativePowerStore();
  const { stepAutoRecover } = worldRestorativePowerStore;
  const worldScreenStore = useWorldScreenStore();
  const { checkIsWorldInPlay } = worldScreenStore;
  const worldStatuesStore = useWorldStatuesStore();
  const { collectOculus, findTouchedOculus } = worldStatuesStore;
  // The player's reach in the world, read once a frame: the Oculus the body touches is collected, the statue in reach
  // Restores the party, and the interactable the prompts select is acted on last, as it may open a screen
  register(WorldFrameSlot.Interaction, ({ delta }) => {
    if (!checkIsWorldInPlay()) return;
    const interactable = readInteraction(inputState, delta);
    const touchedOculus = findTouchedOculus();
    if (touchedOculus) collectOculus(touchedOculus.regionId, touchedOculus.place);
    const isNearStatue = interactionPrompts.value.interactables.some(
      ({ id, kind }) =>
        kind === InteractionKind.Activate && unlockedLandmarkIds.value.has(id) && Boolean(getStatueRegionId(id)),
    );
    stepAutoRecover({ deltaSeconds: delta, getMaxHealth: getMemberMaxHealth, isNearStatue, party });
    dispatchInteraction(interactable);
  });
  return { interactables, ...interaction, pressInteractable };
};

import type { MapCamera } from "#src/models/map/MapCamera";
import type { OculusPlace } from "#src/models/oculus/OculusPlace";
import type { GenshinSave } from "#src/models/save/GenshinSave";
import type { RegionId } from "#src/models/shared/RegionId";
import type { StatueLevel } from "#src/models/statue/StatueLevel";
import type { StatueRegionProgressSave } from "#src/models/statue/StatueProgressSave";
import type { WorldDrop } from "#src/models/world/WorldDrop";
import type { GroundPoint } from "genshin-engine";

import { InteractionDispatchOrder } from "#src/models/interaction/InteractionDispatchOrder";
import { ScreenKind } from "#src/models/screen/ScreenKind";
import { payOfferingLevels } from "#src/services/offering/payOfferingLevels";
import { claimStatueLevel } from "#src/services/statue/claimStatueLevel";
import { computeMaximumStamina } from "#src/services/statue/computeMaximumStamina";
import { computeStatueLevelEvents } from "#src/services/statue/computeStatueLevelEvents";
import { OCULUS_MINIMAP_DISTANCE, OCULUS_TOUCH_RADIUS } from "#src/services/statue/constants";
import { findOculus } from "#src/services/statue/findOculus";
import { getNearOculusPlaces } from "#src/services/statue/getNearOculusPlaces";
import { getStatueRegionId } from "#src/services/statue/getStatueRegionId";
import { offerStatueOculi } from "#src/services/statue/offerStatueOculi";
import { readStatueLevels } from "#src/services/statue/readStatueLevels";
import { resonateRegion } from "#src/services/statue/resonateRegion";
import { toStatueRegionProgress, toStatueRegionProgressSave } from "#src/services/statue/statueRegionProgress";
import { useWorldPickupsStore } from "#src/store/gathering/pickups";
import { useWorldAdventureRankStore } from "#src/store/progression/adventureRank";
import { useWorldInteractionStore } from "#src/store/session/interaction";
import { useWorldSaveStore } from "#src/store/session/save";
import { useWorldScreenStore } from "#src/store/session/screen";
import { useWorldSessionStore } from "#src/store/session/session";
import { useWorldTablesStore } from "#src/store/session/tables";
import { useWorldMapStore } from "#src/store/world/map";
import { getSynchronizedFunction } from "@esposter/shared";
import { InteractionKind } from "genshin-interface";
import { defineStore } from "pinia";
import { computed, ref, shallowRef } from "vue";

// The statues' state the world holds: each region's level, the level its rewards are claimed through and the Oculi
// Held, and the Oculi found, with the Oculi of every region in reach. A touch within the touch
// Radius collects an Oculus and holds it in its region, a resonance starts its region at level one, and the Worship
// Statue offers the Oculi held and pays each level's rewards as that level is claimed, one level an action. What the
// Bag has no room for drops where the claim was made. The session starts it after the pickups and the adventure rank,
// And stops it as it unmounts
export const useWorldStatuesStore = defineStore("world/statues", () => {
  const worldSaveStore = useWorldSaveStore();
  const { register } = worldSaveStore;
  const worldAdventureRankStore = useWorldAdventureRankStore();
  const worldInteractionStore = useWorldInteractionStore();
  const { register: registerInteraction } = worldInteractionStore;
  const worldMapStore = useWorldMapStore();
  const { activateLandmark } = worldMapStore;
  const worldPickupsStore = useWorldPickupsStore();
  const worldScreenStore = useWorldScreenStore();
  const worldSessionStore = useWorldSessionStore();
  const worldTablesStore = useWorldTablesStore();
  const { events, runInSession } = worldSessionStore;
  const foundOculusIds = shallowRef<ReadonlySet<string>>(new Set());
  const regionStatueProgressMap = shallowRef<ReadonlyMap<RegionId, StatueRegionProgressSave>>(new Map());
  // The scene's region Oculus map, read where the Oculi are derived, since the scene mounts after the session starts
  const getRegionOculusMap = shallowRef<() => ReadonlyMap<RegionId, OculusPlace[]> | undefined>();
  const oculusPlaces = computed(() => [...(getRegionOculusMap.value?.()?.values() ?? [])].flat());
  // The body that touches an Oculus and the camera the minimap marks those near it from, which the scene owns
  let characterBody: { position: GroundPoint } | undefined;
  let getMapCamera: (() => MapCamera) | undefined;
  const unfoundOculusPlaces = computed(() => oculusPlaces.value.filter(({ id }) => !foundOculusIds.value.has(id)));
  const nearOculusPlaces = computed(() =>
    getMapCamera
      ? getNearOculusPlaces(oculusPlaces.value, foundOculusIds.value, getMapCamera(), OCULUS_MINIMAP_DISTANCE)
      : [],
  );
  // The unfound Oculus the body is touching with the region it is held in, if it is touching one, which the frame
  // Collects
  const findTouchedOculus = (): { place: OculusPlace; regionId: RegionId } | undefined => {
    if (!characterBody) return undefined;
    for (const [regionId, places] of getRegionOculusMap.value?.() ?? []) {
      const place = getNearOculusPlaces(places, foundOculusIds.value, characterBody.position, OCULUS_TOUCH_RADIUS)[0];
      if (place) return { place, regionId };
    }
    return undefined;
  };
  // A region's progress as the save holds it, which a region no save holds yet starts from at none
  const getRegionProgress = (regionId: RegionId): StatueRegionProgressSave =>
    regionStatueProgressMap.value.get(regionId) ?? { claimedLevel: 0, heldCount: 0, level: 0 };
  // The region's progress is kept as the save holds it, its levels left to the table. A level the region rises to is an
  // Achievement event for its city, read against the level the region held before it
  const setRegionProgress = (regionId: RegionId, progress: StatueRegionProgressSave) => {
    const achievementEvents = computeStatueLevelEvents(
      regionId,
      getRegionProgress(regionId).level,
      progress.level,
      worldTablesStore.regionCityIds,
    );
    if (achievementEvents.length > 0) events.emit("achievementEvents", achievementEvents);
    regionStatueProgressMap.value = new Map([...regionStatueProgressMap.value, [regionId, progress]]);
  };
  const payLevels = (gainedLevels: StatueLevel[], source: Pick<WorldDrop, "id" | "position">) => {
    const paid = payOfferingLevels(
      gainedLevels,
      worldSessionStore.inventory,
      worldSessionStore.wallet,
      worldTablesStore.nameText,
      worldTablesStore.materialDataMap,
      worldTablesStore.itemRooms,
    );
    worldSessionStore.setInventory(paid.inventory);
    worldSessionStore.setWallet(paid.wallet);
    worldPickupsStore.placeWorldDrops(source, paid.overflowItems);
    return paid.adventureExp;
  };
  // The levels each region's statues were last read to take, by region, which the maximum stamina rises with
  const regionLevelsMap = shallowRef<ReadonlyMap<RegionId, StatueLevel[]>>(new Map());
  // A region's levels are kept as they arrive and handed to `onRead`, both only while the session that read them runs
  const readRegionLevelsInSession = (
    regionId: RegionId,
    onRead: (levels: StatueLevel[]) => void,
    onError?: () => void,
  ) =>
    runInSession(
      () => readStatueLevels(worldTablesStore.gameDataBaseUrl, `statueLevels/${regionId}`),
      (levels) => {
        regionLevelsMap.value = new Map([...regionLevelsMap.value, [regionId, levels]]);
        onRead(levels);
      },
      onError,
    );
  // The levels a region's statues take, handed to the caller once they have arrived, so the Worship Statue opens with
  // Its Screen showing each level and its rewards, and a resonance reads them before it acts
  const readRegionLevels = getSynchronizedFunction(readRegionLevelsInSession);
  // The party's maximum stamina, raised by the levels each region has reached, from the levels read so far
  const staminaMaximum = computed(() =>
    computeMaximumStamina(
      Array.from(regionStatueProgressMap.value, ([regionId, progress]) =>
        toStatueRegionProgress(progress, regionLevelsMap.value.get(regionId) ?? []),
      ),
    ),
  );
  // Touching an Oculus collects it once, holding it in its region, and gives its Adventure EXP
  // A touch that lands while an Oculus's levels are still arriving waits for them, rather than reading them again
  const collectingOculusIds = new Set<string>();
  const collectOculus = getSynchronizedFunction(
    async (regionId: RegionId, source: Pick<WorldDrop, "id" | "position">) => {
      if (collectingOculusIds.has(source.id)) return;
      collectingOculusIds.add(source.id);
      await readRegionLevelsInSession(
        regionId,
        (levels) => {
          collectingOculusIds.delete(source.id);
          const progress = getRegionProgress(regionId);
          const isNewlyFound = !foundOculusIds.value.has(source.id);
          const found = findOculus(foundOculusIds.value, source.id, toStatueRegionProgress(progress, levels));
          foundOculusIds.value = found.foundOculusIds;
          if (isNewlyFound && found.foundOculusIds.has(source.id)) events.emit("oculusFound");
          worldAdventureRankStore.gainWorldAdventureExp(found.adventureExp);
          setRegionProgress(regionId, toStatueRegionProgressSave(found.progress, progress.claimedLevel));
        },
        () => {
          collectingOculusIds.delete(source.id);
        },
      );
    },
  );
  // A resonance with a statue starts its region at level one. Level one is reached, its rewards waiting to be claimed
  const resonateStatue = (landmarkId: string) => {
    const regionId = getStatueRegionId(landmarkId);
    if (!regionId) return;
    readRegionLevels(regionId, (levels) => {
      const progress = getRegionProgress(regionId);
      const resonated = resonateRegion(toStatueRegionProgress(progress, levels));
      setRegionProgress(regionId, toStatueRegionProgressSave(resonated, progress.claimedLevel));
    });
  };
  // The Worship Statue offers the Oculi a started region holds, reaching each level they complete and leaving its
  // Rewards to be claimed
  const offerOculi = (regionId: RegionId, levels: StatueLevel[]) => {
    const progress = getRegionProgress(regionId);
    const offered = offerStatueOculi(toStatueRegionProgress(progress, levels));
    setRegionProgress(regionId, toStatueRegionProgressSave(offered, progress.claimedLevel));
  };
  // A claim takes the next level the region has reached, paying its rewards once; a region with none left to claim is
  // Left as it is
  const claimLevel = (regionId: RegionId, levels: StatueLevel[], source: Pick<WorldDrop, "id" | "position">) => {
    const progress = getRegionProgress(regionId);
    const offeringProgress = toStatueRegionProgress(progress, levels);
    const claim = claimStatueLevel(offeringProgress, progress.claimedLevel);
    if (!claim.claimed) return;
    worldAdventureRankStore.gainWorldAdventureExp(payLevels([claim.claimed], source));
    setRegionProgress(regionId, toStatueRegionProgressSave(offeringProgress, claim.claimedLevel));
  };
  // The Worship Statue on screen: the statue it was opened at and the region's levels as the screen read them, which
  // Its Offer and claim act on
  const worshipLandmarkId = ref("");
  const worshipLevels = shallowRef<StatueLevel[]>([]);
  const worshipRegionId = computed(() =>
    worshipLandmarkId.value ? getStatueRegionId(worshipLandmarkId.value) : undefined,
  );
  // F on a resonated statue opens its Worship Statue, its levels read first so the screen shows each level and its
  // Rewards
  const openWorship = (landmarkId: string) => {
    const regionId = getStatueRegionId(landmarkId);
    if (!regionId) return;
    readRegionLevels(regionId, (levels) => {
      worshipLandmarkId.value = landmarkId;
      worshipLevels.value = levels;
      worldScreenStore.screenKind = ScreenKind.Worship;
    });
  };
  const offerWorship = () => {
    if (worshipRegionId.value) offerOculi(worshipRegionId.value, worshipLevels.value);
  };
  // A claim takes the next level the region has reached, its rewards dropping where the Worship Statue was opened if
  // The bag has no room for them
  const claimWorship = () => {
    if (!worshipRegionId.value || !characterBody) return;
    claimLevel(worshipRegionId.value, worshipLevels.value, {
      id: worshipLandmarkId.value,
      position: characterBody.position,
    });
  };
  // The name of a reward's item in the reader's language, which a level pays by its material
  const getWorshipItemName = (itemId: number) =>
    worldTablesStore.nameText[worldTablesStore.materialDataMap.get(itemId)?.nameTextId ?? ""] ?? "";
  const start = (saved: {
    characterBody: { position: GroundPoint };
    foundOculusIds: ReadonlySet<string>;
    getMapCamera: () => MapCamera;
    getRegionOculusMap: () => ReadonlyMap<RegionId, OculusPlace[]> | undefined;
    regionStatueProgressMap: ReadonlyMap<RegionId, StatueRegionProgressSave>;
  }) => {
    // A resonated statue is worshipped from its prompt, and any other landmark is activated from its own, which
    // Resonates the statue it is
    registerInteraction({
      kind: InteractionKind.Activate,
      matches: ({ id }) => worldMapStore.unlockedLandmarkIds.has(id) && Boolean(getStatueRegionId(id)),
      order: InteractionDispatchOrder.ActivateStatue,
      run: ({ id }) => {
        openWorship(id);
      },
    });
    registerInteraction({
      kind: InteractionKind.Activate,
      matches: () => true,
      order: InteractionDispatchOrder.ActivateLandmark,
      run: ({ id }) => {
        activateLandmark(id, () => {
          resonateStatue(id);
        });
      },
    });
    ({ characterBody, getMapCamera } = saved);
    foundOculusIds.value = saved.foundOculusIds;
    getRegionOculusMap.value = saved.getRegionOculusMap;
    regionStatueProgressMap.value = saved.regionStatueProgressMap;
    // A region the save has started reads its levels on load, so the maximum stamina it raised holds from the start,
    // Not from the region's next read
    for (const [regionId, { level }] of saved.regionStatueProgressMap)
      if (level > 0) readRegionLevels(regionId, () => undefined);
  };
  const stop = () => {
    characterBody = undefined;
    getMapCamera = undefined;
    collectingOculusIds.clear();
    foundOculusIds.value = new Set();
    getRegionOculusMap.value = undefined;
    regionLevelsMap.value = new Map();
    regionStatueProgressMap.value = new Map();
    worshipLandmarkId.value = "";
    worshipLevels.value = [];
  };
  // The Oculi found and each region's statue progress, as the save holds them
  const toSave = (): Pick<GenshinSave, "statues"> => ({
    statues: { foundOculusIds: [...foundOculusIds.value], regions: Object.fromEntries(regionStatueProgressMap.value) },
  });
  register(toSave, foundOculusIds, regionStatueProgressMap);
  return {
    claimWorship,
    collectOculus,
    findTouchedOculus,
    foundOculusIds,
    getRegionProgress,
    getWorshipItemName,
    nearOculusPlaces,
    oculusPlaces,
    offerWorship,
    openWorship,
    regionStatueProgressMap,
    resonateStatue,
    staminaMaximum,
    start,
    stop,
    unfoundOculusPlaces,
    worshipLevels,
    worshipRegionId,
  };
});

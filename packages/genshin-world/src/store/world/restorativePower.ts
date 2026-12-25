import type { Party } from "#src/models/party/Party";
import type { RegionId } from "#src/models/shared/RegionId";
import type { AutoRecoverDwell } from "#src/models/statue/AutoRecoverDwell";
import type { AutoRecoverSetting } from "#src/models/statue/AutoRecoverSetting";
import type { RestorativePower } from "#src/models/statue/RestorativePower";

import { TRAVELER_BONUS_QUEST_ID } from "#src/services/character/constants";
import { advanceAutoRecoverDwell } from "#src/services/statue/advanceAutoRecoverDwell";
import { autoRecoverParty } from "#src/services/statue/autoRecoverParty";
import { computeTravelerElement } from "#src/services/statue/computeTravelerElement";
import {
  AUTO_RECOVER_THRESHOLD_DEFAULT_PERCENT,
  AUTO_RECOVER_THRESHOLD_MAXIMUM_PERCENT,
  RESTORATIVE_POWER_PER_STATUE,
} from "#src/services/statue/constants";
import { countUnlockedStatues } from "#src/services/statue/countUnlockedStatues";
import { getResonatedRegionIds } from "#src/services/statue/getResonatedRegionIds";
import { getTravelerElementBonusLines } from "#src/services/statue/getTravelerElementBonusLines";
import { regenerateRestorativePower } from "#src/services/statue/regenerateRestorativePower";
import { useWorldQuestsStore } from "#src/store/progression/quests";
import { useWorldSessionStore } from "#src/store/session/session";
import { useWorldMapStore } from "#src/store/world/map";
import { defineStore } from "pinia";
import { computed, ref, shallowRef, watch } from "vue";

const createAutoRecoverSetting = (): AutoRecoverSetting => ({
  isOn: false,
  thresholdPercent: AUTO_RECOVER_THRESHOLD_DEFAULT_PERCENT,
});
// The Traveler's resonated regions, Restorative Power and auto-recover, which the statues' Blessing reads and the
// Combat and the frame take. The save holds no pool and no auto-recover setting, so they are kept for the session.
// The session starts it with the landmarks the save unlocked, and the landmarks set the resonated regions again as
// They change
export const useWorldRestorativePowerStore = defineStore("world/restorativePower", () => {
  const worldMapStore = useWorldMapStore();
  const worldQuestsStore = useWorldQuestsStore();
  const worldSessionStore = useWorldSessionStore();
  const { getWorldNow } = worldSessionStore;
  // The region of each Statue of The Seven unlocked, in the order they were, and how many statues of either kind are
  const resonatedRegionIds = shallowRef<RegionId[]>([]);
  const unlockedStatueCount = ref(0);
  // The Restorative Power the Statue's Blessing holds, full to the statues resonated with once the session starts
  const restorativePower = shallowRef<RestorativePower>({ amount: 0, changedAt: Temporal.Now.instant() });
  // Auto-recover as the Blessing sets it, off at its starting threshold, and the stand by a statue's base it runs
  // After its Dwell
  const autoRecoverSetting = shallowRef<AutoRecoverSetting>(createAutoRecoverSetting());
  let autoRecoverDwell: AutoRecoverDwell = { isRecovered: false, seconds: 0 };
  // The landmarks' watch, made by the session's start and stopped by its stop, so a session that has ended leaves
  // No watch on the map behind
  let stopLandmarkWatch: (() => void) | undefined;
  const travelerElement = computed(() => computeTravelerElement(resonatedRegionIds.value));
  const travelerBonusLines = computed(() =>
    getTravelerElementBonusLines(
      resonatedRegionIds.value,
      worldQuestsStore.finishedMainQuestIds.has(TRAVELER_BONUS_QUEST_ID),
    ),
  );
  // Auto-recover runs once a stand by a statue's base reaches its dwell, with the switch on
  const stepAutoRecover = ({
    deltaSeconds,
    getMaxHealth,
    isNearStatue,
    party,
  }: {
    deltaSeconds: number;
    getMaxHealth: (characterId: number) => number | undefined;
    isNearStatue: boolean;
    party: Party;
  }) => {
    const autoRecoverStep = advanceAutoRecoverDwell(
      autoRecoverDwell,
      isNearStatue && autoRecoverSetting.value.isOn,
      deltaSeconds,
    );
    autoRecoverDwell = autoRecoverStep.dwell;
    if (autoRecoverStep.isDue)
      restorativePower.value = autoRecoverParty(
        party,
        regenerateRestorativePower(restorativePower.value, unlockedStatueCount.value, getWorldNow()),
        autoRecoverSetting.value.thresholdPercent / AUTO_RECOVER_THRESHOLD_MAXIMUM_PERCENT,
        (characterId) => getMaxHealth(characterId) ?? 0,
      );
  };
  const setUnlockedLandmarkIds = (landmarkIds: ReadonlySet<string>) => {
    resonatedRegionIds.value = getResonatedRegionIds(landmarkIds);
    unlockedStatueCount.value = countUnlockedStatues(landmarkIds);
  };
  const start = (unlockedLandmarkIdSet: ReadonlySet<string>) => {
    setUnlockedLandmarkIds(unlockedLandmarkIdSet);
    restorativePower.value = {
      amount: RESTORATIVE_POWER_PER_STATUE * unlockedStatueCount.value,
      changedAt: getWorldNow(),
    };
    stopLandmarkWatch = watch(() => worldMapStore.unlockedLandmarkIds, setUnlockedLandmarkIds);
  };
  const stop = () => {
    stopLandmarkWatch?.();
    stopLandmarkWatch = undefined;
    setUnlockedLandmarkIds(new Set());
    restorativePower.value = { amount: 0, changedAt: Temporal.Now.instant() };
    autoRecoverSetting.value = createAutoRecoverSetting();
    autoRecoverDwell = { isRecovered: false, seconds: 0 };
  };

  return {
    autoRecoverSetting,
    resonatedRegionIds,
    restorativePower,
    start,
    stepAutoRecover,
    stop,
    travelerBonusLines,
    travelerElement,
    unlockedStatueCount,
  };
});

import type { CommissionDay } from "#src/models/commission/CommissionDay";
import type { CommissionSlice } from "#src/models/commission/CommissionSlice";
import type { EncounterPoints } from "#src/models/commission/EncounterPoints";
import type { LongTermEncounterPoints } from "#src/models/commission/LongTermEncounterPoints";

import { advanceCommissionForQuest } from "#src/services/commission/advanceCommissionForQuest";
import { checkIsAdventureEncountersUnlocked } from "#src/services/commission/checkIsAdventureEncountersUnlocked";
import { computeCommissionDay } from "#src/services/commission/computeCommissionDay";
import { computeEncounterPointOverflow } from "#src/services/commission/computeEncounterPointOverflow";
import { computeEncounterPointStorage } from "#src/services/commission/computeEncounterPointStorage";
import {
  HALF_POINTS_PER_ENCOUNTER_POINT,
  LONG_TERM_MAJOR_VERSION,
  OCULUS_ENCOUNTER_HALF_POINTS,
} from "#src/services/commission/constants";
import { earnEncounterPoints } from "#src/services/commission/earnEncounterPoints";
import { earnLongTermEncounterPoints } from "#src/services/commission/earnLongTermEncounterPoints";
import { getCollectedEncounterHalfPoints } from "#src/services/commission/getCollectedEncounterHalfPoints";
import { getQuestEncounterHalfPoints } from "#src/services/commission/getQuestEncounterHalfPoints";
import { joinCommissionPool } from "#src/services/commission/joinCommissionPool";
import { readCommissionSlices } from "#src/services/commission/readCommissionSlices";
import { readEncounterPoints } from "#src/services/commission/readEncounterPoints";
import { readLongTermEncounterPoints } from "#src/services/commission/readLongTermEncounterPoints";
import { toHandbookDayCommissions } from "#src/services/handbook/toHandbookDayCommissions";
import { createReadyQueue } from "#src/services/shared/createReadyQueue";
import { checkIsDailyResetDayCurrent } from "#src/services/time/checkIsDailyResetDayCurrent";
import { useWorldAdventureRankStore } from "#src/store/progression/adventureRank";
import { useWorldQuestsStore } from "#src/store/progression/quests";
import { useWorldSessionStore } from "#src/store/session/session";
import { useWorldTablesStore } from "#src/store/session/tables";
import { defineStore } from "pinia";
import { computed, shallowRef } from "vue";

const createEmptyCommissionDay = (): CommissionDay => ({
  claimedCommissionIds: [],
  dealtAt: Temporal.Instant.fromEpochMilliseconds(0),
  dealtCommissions: [],
  isBonusClaimed: false,
});
const createEmptyEncounterPoints = (): EncounterPoints => ({
  earnedOn: Temporal.Instant.fromEpochMilliseconds(0),
  halfPoints: 0,
});
const createEmptyLongTermEncounterPoints = (): LongTermEncounterPoints => ({
  halfPoints: 0,
  majorVersion: LONG_TERM_MAJOR_VERSION,
});
// The day's commissions the session holds: every region's daily tasks read as the world opens, and the day dealt again
// From them once the save is loaded when it was dealt before the latest daily reset. A quest in progress that finishes
// Finishes its quest task. Events for the saved day's tasks wait for the tables to recover after a failed read.
export const useWorldCommissionsStore = defineStore("world/commissions", () => {
  const worldAdventureRankStore = useWorldAdventureRankStore();
  const worldQuestsStore = useWorldQuestsStore();
  const worldSessionStore = useWorldSessionStore();
  const worldTablesStore = useWorldTablesStore();
  const { events, getWorldNow, readWhenReady } = worldSessionStore;
  const commissionSlices = shallowRef<CommissionSlice[]>([]);
  const commissionDay = shallowRef<CommissionDay>(createEmptyCommissionDay());
  const encounterPoints = shallowRef<EncounterPoints>(createEmptyEncounterPoints());
  const longTermEncounterPoints = shallowRef<LongTermEncounterPoints>(createEmptyLongTermEncounterPoints());
  // Every region's tasks as one slice, which a dealt commission is found among whichever region it is preferred in
  const commissionSlice = computed<CommissionSlice | undefined>(() => {
    const [firstSlice] = commissionSlices.value;
    if (!firstSlice) return undefined;
    return {
      bonuses: firstSlice.bonuses,
      rewardTiers: firstSlice.rewardTiers,
      tasks: commissionSlices.value.flatMap(({ tasks }) => tasks),
    };
  });
  // Earns half points, held up to the storage the day's finished commissions leave, which is read here so a commission
  // Finished by the same event counts, and the points past the storage are kept as Long-Term Encounter Points in the
  // Major version the game is in now
  const earnEncounterHalfPoints = (halfPoints: number, at: Temporal.Instant) => {
    const points = readEncounterPoints(encounterPoints.value, at);
    const storage = computeEncounterPointStorage(commissionDay.value, commissionSlice.value);
    encounterPoints.value = earnEncounterPoints(points, halfPoints, storage);
    const overflow = computeEncounterPointOverflow(points, halfPoints, storage);
    if (overflow > 0)
      longTermEncounterPoints.value = earnLongTermEncounterPoints(
        longTermEncounterPoints.value,
        overflow,
        LONG_TERM_MAJOR_VERSION,
      );
  };
  // The whole points held at the world's clock, which a claim spends one of and the daily reset takes
  const wholeEncounterPoints = computed(() =>
    Math.floor(
      readEncounterPoints(encounterPoints.value, worldSessionStore.worldNow).halfPoints /
        HALF_POINTS_PER_ENCOUNTER_POINT,
    ),
  );
  const wholeLongTermEncounterPoints = computed(() =>
    Math.floor(
      readLongTermEncounterPoints(longTermEncounterPoints.value, LONG_TERM_MAJOR_VERSION).halfPoints /
        HALF_POINTS_PER_ENCOUNTER_POINT,
    ),
  );
  // The Adventure Encounters panel opens at its unlock rank, below which no Encounter Point is spent from the
  // Commissions tab
  const isAdventureEncountersUnlocked = computed(() =>
    checkIsAdventureEncountersUnlocked(worldAdventureRankStore.rank),
  );
  // The daily points the storage holds at most, in whole points, which the panel shows beside the points held
  const encounterPointLimit = computed(() =>
    Math.floor(
      computeEncounterPointStorage(commissionDay.value, commissionSlice.value) / HALF_POINTS_PER_ENCOUNTER_POINT,
    ),
  );
  // The day's four as the Adventurer Handbook's Commissions tab lists them, none while no region's tasks are read
  const handbookDayCommissions = computed(() =>
    commissionSlice.value
      ? toHandbookDayCommissions(
          commissionDay.value,
          commissionSlice.value,
          isAdventureEncountersUnlocked.value ? wholeEncounterPoints.value : 0,
        )
      : [],
  );
  // Starts the store from the save: its day and points as they were saved, and the slices read once the world is ready.
  // The events it counts are registered here, since the session clears its emitter as it stops
  const start = (saved: {
    commissionDay: CommissionDay;
    encounterPoints: EncounterPoints;
    longTermEncounterPoints: LongTermEncounterPoints;
  }) => {
    commissionDay.value = saved.commissionDay;
    encounterPoints.value = saved.encounterPoints;
    longTermEncounterPoints.value = saved.longTermEncounterPoints;
    // Only a day already dealt can hold a task that changes the storage before the tables arrive.
    const { markReady, onReady } = createReadyQueue();
    if (saved.commissionDay.dealtCommissions.length === 0) markReady();
    readWhenReady(
      () => readCommissionSlices(worldTablesStore.gameDataBaseUrl),
      (slices) => {
        commissionSlices.value = slices;
        const now = getWorldNow();
        const heldPlaces = new Set(worldQuestsStore.questTargetIds);
        commissionDay.value = computeCommissionDay(
          saved.commissionDay,
          now,
          joinCommissionPool(slices, worldQuestsStore.finishedMainQuestIds),
          heldPlaces,
          worldAdventureRankStore.rank,
          Math.random,
        );
        markReady();
      },
    );
    const recordProgress = (halfPoints: number, questId?: string) => {
      const at = getWorldNow();
      onReady(() => {
        // A retry can cross the daily reset. Yesterday's quest cannot finish today's task.
        if (!checkIsDailyResetDayCurrent(at, commissionDay.value.dealtAt)) return;
        if (questId !== undefined && commissionSlice.value)
          commissionDay.value = advanceCommissionForQuest(commissionDay.value, commissionSlice.value, questId);
        if (halfPoints > 0) earnEncounterHalfPoints(halfPoints, at);
      });
    };
    events.on("finishQuest", (quest) => {
      recordProgress(getQuestEncounterHalfPoints(quest.kind), quest.id);
    });
    // A gathering point picked up earns the half point the wiki gives its item, and none where the wiki gives none
    // A chest's item or a dropped one raises only the quest event, so it earns none here
    events.on("gatheringPickedUp", (itemId) => {
      const halfPoints = getCollectedEncounterHalfPoints(itemId);
      if (halfPoints > 0) recordProgress(halfPoints);
    });
    // An Oculus found for the first time earns its half point
    events.on("oculusFound", () => {
      recordProgress(OCULUS_ENCOUNTER_HALF_POINTS);
    });
  };
  // The store holds no day, slice or point once its session has stopped, so the next session starts from none of them
  const stop = () => {
    commissionSlices.value = [];
    commissionDay.value = createEmptyCommissionDay();
    encounterPoints.value = createEmptyEncounterPoints();
    longTermEncounterPoints.value = createEmptyLongTermEncounterPoints();
  };
  return {
    commissionDay,
    commissionSlice,
    encounterPointLimit,
    encounterPoints,
    handbookDayCommissions,
    isAdventureEncountersUnlocked,
    longTermEncounterPoints,
    start,
    stop,
    wholeEncounterPoints,
    wholeLongTermEncounterPoints,
  };
});

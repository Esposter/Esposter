import type { CommissionDay } from "#src/models/commission/CommissionDay";
import type { CommissionSlice } from "#src/models/commission/CommissionSlice";
import type { EncounterPoints } from "#src/models/commission/EncounterPoints";
import type { LongTermEncounterPoints } from "#src/models/commission/LongTermEncounterPoints";
import type { Quest } from "#src/models/quest/Quest";
import type { QuestProgress } from "#src/models/quest/QuestProgress";

import { CommissionFinishKind } from "#src/models/commission/CommissionFinishKind";
import { CommissionKind } from "#src/models/commission/CommissionKind";
import { QuestKind } from "#src/models/quest/QuestKind";
import { QuestObjectiveKind } from "#src/models/quest/QuestObjectiveKind";
import { RegionId } from "#src/models/shared/RegionId";
import {
  ADVENTURE_ENCOUNTERS_UNLOCK_RANK,
  ENCOUNTER_POINT_STORAGE,
  HALF_POINTS_PER_ENCOUNTER_POINT,
  LONG_TERM_MAJOR_VERSION,
  QUEST_ENCOUNTER_POINTS,
} from "#src/services/commission/constants";
import { createCommission } from "#src/services/commission/createCommission.test";
import { readCommissionSlices } from "#src/services/commission/readCommissionSlices";
import { flushReads } from "#src/services/shared/flushReads.test";
import { GAME_DAY_START_HOUR } from "#src/services/time/constants";
import { createWorldClock } from "#src/services/time/createWorldClock.test";
import { startTestAdventureRank } from "#src/store/progression/adventureRank.fixture";
import { useWorldCommissionsStore } from "#src/store/progression/commissions";
import { useWorldQuestsStore } from "#src/store/progression/quests";
import { createMainQuest } from "#src/store/progression/quests.fixture";
import { startTestWorldSession } from "#src/store/session/session.fixture";
import { storeToRefs } from "pinia";
import { describe, expect, test, vi } from "vitest";

vi.mock(import("#src/services/commission/readCommissionSlices"));

// The commissions store as a load of the save starts it, with the day and the points the save holds
const startCommissions = ({
  savedCommissionDay,
  savedEncounterPoints,
  savedLongTermEncounterPoints,
}: {
  savedCommissionDay: CommissionDay;
  savedEncounterPoints: EncounterPoints;
  savedLongTermEncounterPoints: LongTermEncounterPoints;
}) => {
  const worldCommissionsStore = useWorldCommissionsStore();
  const { start } = worldCommissionsStore;
  start({
    commissionDay: savedCommissionDay,
    encounterPoints: savedEncounterPoints,
    longTermEncounterPoints: savedLongTermEncounterPoints,
  });
  return storeToRefs(worldCommissionsStore);
};

describe(useWorldCommissionsStore, () => {
  const COMMISSION_IDS = [2, 3, 4, 5];

  const createSlice = (): CommissionSlice => ({
    bonuses: [],
    rewardTiers: [],
    tasks: COMMISSION_IDS.map((id) => ({
      centerPosition: `Event_${id}`,
      enterDistance: 40,
      exitDistance: 60,
      finishKind: CommissionFinishKind.Monster,
      finishProgress: 8,
      id,
      kind: CommissionKind.Scene,
      nameTextId: String(id),
      newGroupIds: [],
      oldGroupIds: [],
      poolId: 3001,
      preferredRegion: RegionId.Liyue,
      questId: "",
      rewardTier: 2,
    })),
  });

  const RANK = 12;
  const CRIMSON_AGATE_ID = "107010";

  // The epoch is eight in the morning in the server's zone, four hours past that day's 04:00 reset, whatever the
  // Reader's zone
  const todayReset = Temporal.Instant.fromEpochMilliseconds(0).subtract({ hours: GAME_DAY_START_HOUR });
  const UNDEALT_DAY = { claimedCommissionIds: [], dealtAt: todayReset, dealtCommissions: [], isBonusClaimed: false };
  const afterReset = todayReset.add({ hours: 1 });
  const nextReset = todayReset.add({ hours: 24 });
  const baseCommissions = { savedLongTermEncounterPoints: { halfPoints: 0, majorVersion: LONG_TERM_MAJOR_VERSION } };

  // The commissions store as a load of the save reads it an hour past the daily reset, holding the given Encounter
  // Points
  const useAfterReset = (
    savedEncounterPoints: EncounterPoints = { earnedOn: todayReset, halfPoints: 0 },
    { getWorldNow, worldNow } = createWorldClock(afterReset),
  ) => {
    const worldSessionStore = startTestWorldSession({ gameDataBaseUrl: "", getWorldNow, worldNow });
    startTestAdventureRank(RANK);
    const commissions = startCommissions({ ...baseCommissions, savedCommissionDay: UNDEALT_DAY, savedEncounterPoints });
    worldSessionStore.markWorldReady();
    return { ...commissions, events: worldSessionStore.events };
  };

  // The session an hour past the daily reset, at the given rank, with the day's commission slice read
  const startDaySession = (rank: number, { getWorldNow, worldNow } = createWorldClock(afterReset)) => {
    const worldSessionStore = startTestWorldSession({ getWorldNow, worldNow });
    startTestAdventureRank(rank);
    vi.mocked(readCommissionSlices).mockResolvedValue([createSlice()]);
    return worldSessionStore;
  };
  // The four unfinished commissions of a kept day, with the given half points held, read at the given rank
  const useUnfinishedDay = (rank: number, halfPoints = 2) => {
    const worldSessionStore = startDaySession(rank);
    const commissions = startCommissions({
      ...baseCommissions,
      savedCommissionDay: {
        claimedCommissionIds: [],
        dealtAt: todayReset,
        dealtCommissions: COMMISSION_IDS.map((commissionId) => ({ commissionId, count: 0, dealtRank: RANK })),
        isBonusClaimed: false,
      },
      savedEncounterPoints: { earnedOn: todayReset, halfPoints },
    });
    worldSessionStore.markWorldReady();
    return commissions;
  };

  test("a day dealt before the daily reset is dealt again", async () => {
    expect.hasAssertions();

    const worldSessionStore = startDaySession(RANK);
    const { commissionDay } = startCommissions({
      ...baseCommissions,
      savedCommissionDay: {
        claimedCommissionIds: [1],
        dealtAt: todayReset.subtract({ minutes: 1 }),
        dealtCommissions: [{ commissionId: 1, count: 3, dealtRank: RANK }],
        isBonusClaimed: false,
      },
      savedEncounterPoints: { earnedOn: todayReset, halfPoints: 0 },
      savedLongTermEncounterPoints: { halfPoints: 0, majorVersion: 0 },
    });
    worldSessionStore.markWorldReady();
    await flushReads();

    expect(commissionDay.value.dealtCommissions).toHaveLength(4);
    expect(commissionDay.value.claimedCommissionIds).toStrictEqual([]);
    expect(commissionDay.value.dealtAt.toString()).toBe(afterReset.toString());
  });

  test("a commission whose place a quest in progress holds is not dealt", async () => {
    expect.hasAssertions();

    const HELD_COMMISSION_ID = 3;
    const HELD_QUEST_ID = 904;
    const worldSessionStore = startDaySession(RANK);
    const worldQuestsStore = useWorldQuestsStore();
    const heldQuest = createMainQuest(HELD_QUEST_ID);
    worldQuestsStore.quests = [
      {
        ...heldQuest,
        steps: [
          {
            id: "0",
            objectives: [{ count: 1, kind: QuestObjectiveKind.GoTo, targetIds: [`Event_${HELD_COMMISSION_ID}`] }],
            textId: "1",
          },
        ],
      },
    ];
    worldQuestsStore.questProgressMap = new Map([[heldQuest.id, { objectiveCounts: [0], stepIndex: 0 }]]);
    const { commissionDay } = startCommissions({
      ...baseCommissions,
      savedCommissionDay: UNDEALT_DAY,
      savedEncounterPoints: { earnedOn: todayReset, halfPoints: 0 },
    });
    worldSessionStore.markWorldReady();
    await flushReads();

    expect(
      commissionDay.value.dealtCommissions
        .map(({ commissionId }) => commissionId)
        .toSorted((firstCommissionId, secondCommissionId) => firstCommissionId - secondCommissionId),
    ).toStrictEqual(COMMISSION_IDS.filter((commissionId) => commissionId !== HELD_COMMISSION_ID));
  });

  test("a quest finished before the tables arrive reduces storage before its points are awarded", async () => {
    expect.hasAssertions();

    const session = startDaySession(ADVENTURE_ENCOUNTERS_UNLOCK_RANK);
    const quest = createMainQuest(7);
    const task = createCommission(20_500, {
      finishKind: CommissionFinishKind.None,
      finishProgress: 1,
      kind: CommissionKind.Quest,
      questId: quest.id,
    });
    vi.mocked(readCommissionSlices).mockResolvedValueOnce([{ ...createSlice(), tasks: [task] }]);
    const { commissionDay, wholeEncounterPoints, wholeLongTermEncounterPoints } = startCommissions({
      ...baseCommissions,
      savedCommissionDay: { ...UNDEALT_DAY, dealtCommissions: [{ commissionId: task.id, count: 0, dealtRank: RANK }] },
      savedEncounterPoints: { earnedOn: todayReset, halfPoints: 0 },
    });
    session.markWorldReady();
    const progress = { objectiveCounts: [], stepIndex: 0 };
    session.events.emit("finishQuest", { ...quest, kind: QuestKind.Archon }, progress, progress);
    await flushReads();

    expect(commissionDay.value.dealtCommissions[0]?.count).toBe(1);
    expect(wholeEncounterPoints.value).toBe(ENCOUNTER_POINT_STORAGE - 1);
    expect(wholeLongTermEncounterPoints.value).toBe(1);
  });

  test("a delayed deal takes only the events since the last reset", async () => {
    expect.hasAssertions();

    const clock = createWorldClock(afterReset);
    const session = startDaySession(ADVENTURE_ENCOUNTERS_UNLOCK_RANK, clock);
    const { encounterPoints } = startCommissions({
      ...baseCommissions,
      savedCommissionDay: {
        ...UNDEALT_DAY,
        dealtCommissions: COMMISSION_IDS.map((commissionId) => ({ commissionId, count: 0, dealtRank: RANK })),
      },
      savedEncounterPoints: { earnedOn: todayReset, halfPoints: 0 },
    });
    session.markWorldReady();
    session.events.emit("oculusFound");
    clock.moveTo(nextReset);
    session.events.emit("gatheringPickedUp", CRIMSON_AGATE_ID);
    await flushReads();

    expect(encounterPoints.value).toStrictEqual({ earnedOn: nextReset, halfPoints: 1 });
  });

  test("a finished Archon quest earns four Encounter Points", () => {
    expect.hasAssertions();

    const { encounterPoints, events } = useAfterReset();
    events.emit("finishQuest", { id: "-1", kind: QuestKind.Archon } as Quest, {} as QuestProgress, {} as QuestProgress);

    expect(encounterPoints.value.halfPoints).toBe(QUEST_ENCOUNTER_POINTS * HALF_POINTS_PER_ENCOUNTER_POINT);
  });

  test("a World quest earns none", () => {
    expect.hasAssertions();

    const { encounterPoints, events } = useAfterReset();
    events.emit("finishQuest", { id: "-1", kind: QuestKind.World } as Quest, {} as QuestProgress, {} as QuestProgress);

    expect(encounterPoints.value.halfPoints).toBe(0);
  });

  test("a finished Archon quest past the storage keeps the overflow as Long-Term Encounter Points", () => {
    expect.hasAssertions();

    const { events, longTermEncounterPoints } = useAfterReset({ earnedOn: todayReset, halfPoints: 4 });
    events.emit("finishQuest", { id: "-1", kind: QuestKind.Archon } as Quest, {} as QuestProgress, {} as QuestProgress);

    expect(longTermEncounterPoints.value).toStrictEqual({ halfPoints: 4, majorVersion: LONG_TERM_MAJOR_VERSION });
  });

  test("the whole Encounter Points held lapse at the next daily reset", () => {
    expect.hasAssertions();

    const clock = createWorldClock(afterReset);
    const { wholeEncounterPoints } = useAfterReset({ earnedOn: todayReset, halfPoints: 2 }, clock);

    expect(wholeEncounterPoints.value).toBe(1);

    clock.moveTo(nextReset);

    expect(wholeEncounterPoints.value).toBe(0);
  });

  test("a collected Crimson Agate earns a half Encounter Point", () => {
    expect.hasAssertions();

    const { encounterPoints, events } = useAfterReset();
    events.emit("gatheringPickedUp", CRIMSON_AGATE_ID);

    expect(encounterPoints.value.halfPoints).toBe(1);
  });

  test("a collected Mnemonic Cluster earns none", () => {
    expect.hasAssertions();

    const { encounterPoints, events } = useAfterReset();
    events.emit("gatheringPickedUp", "107033");

    expect(encounterPoints.value.halfPoints).toBe(0);
  });

  test("a Crimson Agate held by a chest earns none", () => {
    expect.hasAssertions();

    const { encounterPoints, events } = useAfterReset();
    events.emit("questEvent", { kind: QuestObjectiveKind.Collect, targetId: CRIMSON_AGATE_ID });

    expect(encounterPoints.value.halfPoints).toBe(0);
  });

  test("an Oculus found the first time earns a half Encounter Point", () => {
    expect.hasAssertions();

    const { encounterPoints, events } = useAfterReset();
    events.emit("oculusFound");

    expect(encounterPoints.value.halfPoints).toBe(1);
  });

  test("the panel is hidden below Adventure Rank 24", async () => {
    expect.hasAssertions();

    const { handbookDayCommissions, isAdventureEncountersUnlocked } = useUnfinishedDay(23);
    await flushReads();

    expect(isAdventureEncountersUnlocked.value).toBe(false);
    expect(handbookDayCommissions.value.map(({ isClaimable }) => isClaimable)).toStrictEqual([
      false,
      false,
      false,
      false,
    ]);
  });

  test("the Commissions tab offers a point claim at Adventure Rank 24", async () => {
    expect.hasAssertions();

    const { handbookDayCommissions, isAdventureEncountersUnlocked } = useUnfinishedDay(
      ADVENTURE_ENCOUNTERS_UNLOCK_RANK,
    );
    await flushReads();

    expect(isAdventureEncountersUnlocked.value).toBe(true);
    expect(handbookDayCommissions.value.map(({ isClaimable }) => isClaimable)).toStrictEqual([true, true, true, true]);
  });

  test("the panel shows the daily points held at Adventure Rank 24", async () => {
    expect.hasAssertions();

    const { encounterPointLimit, isAdventureEncountersUnlocked, wholeEncounterPoints, wholeLongTermEncounterPoints } =
      useUnfinishedDay(ADVENTURE_ENCOUNTERS_UNLOCK_RANK, 4);
    await flushReads();

    expect(isAdventureEncountersUnlocked.value).toBe(true);
    expect(wholeEncounterPoints.value).toBe(2);
    expect(encounterPointLimit.value).toBe(ENCOUNTER_POINT_STORAGE);
    expect(wholeLongTermEncounterPoints.value).toBe(0);
  });

  test("a day dealt by a read that settles after its session has stopped is not dealt", async () => {
    expect.hasAssertions();

    const slicesRead = Promise.withResolvers<CommissionSlice[]>();
    const worldSessionStore = startDaySession(RANK);
    vi.mocked(readCommissionSlices).mockReturnValueOnce(slicesRead.promise);
    const { commissionSlice } = startCommissions({
      ...baseCommissions,
      savedCommissionDay: UNDEALT_DAY,
      savedEncounterPoints: { earnedOn: todayReset, halfPoints: 0 },
    });
    worldSessionStore.markWorldReady();
    const worldCommissionsStore = useWorldCommissionsStore();
    const { stop } = worldCommissionsStore;

    worldSessionStore.stop();
    stop();
    slicesRead.resolve([createSlice()]);
    await flushReads();

    expect(commissionSlice.value).toBeUndefined();
  });
});

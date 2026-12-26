import type { ExplorationArea } from "#src/models/exploration/ExplorationArea";
import type { PlacedDoing } from "#src/models/exploration/PlacedDoing";
import type { Quest } from "#src/models/quest/Quest";
import type { QuestEvent } from "#src/models/quest/QuestEvent";
import type { QuestProgress } from "#src/models/quest/QuestProgress";
import type { ReputationCity } from "#src/models/reputation/ReputationCity";
import type { TransPointReward } from "#src/models/transPoint/TransPointReward";
import type { StatueLandmark } from "#src/models/world/StatueLandmark";
import type { StatueOfTheNewMoonLandmark } from "#src/models/world/StatueOfTheNewMoonLandmark";
import type { WaypointLandmark } from "#src/models/world/WaypointLandmark";
import type { DomainEntranceLandmark } from "#src/services/world/DomainEntranceLandmark";
import type { RegionLandmarks } from "#src/services/world/JumpLandmark";

import { useWorldExploration } from "#src/composables/useWorldExploration";
import { DomainKind } from "#src/models/domains/DomainKind";
import { ExplorationKind } from "#src/models/exploration/ExplorationKind";
import { Currency } from "#src/models/inventory/Currency";
import { MapPinKind } from "#src/models/map/MapPinKind";
import { QuestId, QuestIds } from "#src/models/quest/QuestId";
import { QuestKind } from "#src/models/quest/QuestKind";
import { QuestObjectiveKind } from "#src/models/quest/QuestObjectiveKind";
import { RegionId } from "#src/models/shared/RegionId";
import { LandmarkKind } from "#src/models/world/LandmarkKind";
import { LandmarkModelId } from "#src/models/world/LandmarkModelId";
import { readMondstadtExplorationAreas } from "#src/services/exploration/readMondstadtExplorationAreas";
import { EMPTY_INVENTORY, EMPTY_WALLET, MORA_ITEM_ID } from "#src/services/inventory/constants";
import { computeJumpPose } from "#src/services/map/computeJumpPose";
import { findNearestLandmark } from "#src/services/map/findNearestLandmark";
import { findPointedLandmark } from "#src/services/map/findPointedLandmark";
import { advanceQuest } from "#src/services/quest/advanceQuest";
import { REPUTATION_WEEKLY_CLAIM_LIMIT } from "#src/services/reputation/constants";
import { readMondstadtReputation } from "#src/services/reputation/readMondstadtReputation";
import { readReputationFunctionTextIds } from "#src/services/reputation/readReputationFunctionTextIds";
import { flushReads } from "#src/services/shared/flushReads.test";
import { readOpenWorldTransPointRewards } from "#src/services/transPoint/readOpenWorldTransPointRewards";
import { readOpenWorldTransPointUnlocks } from "#src/services/transPoint/readOpenWorldTransPointUnlocks";
import { readRegionData } from "#src/services/world/readRegionData";
import { readRegionLandmarks } from "#src/services/world/readRegionLandmarks";
import { useWorldAdventureRankStore } from "#src/store/progression/adventureRank";
import { useWorldQuestsStore } from "#src/store/progression/quests";
import { createInteractQuest } from "#src/store/progression/quests.fixture";
import { useWorldReputationStore } from "#src/store/progression/reputation";
import { useWorldSaveStore } from "#src/store/session/save";
import { useWorldSessionStore } from "#src/store/session/session";
import { startTestWorldSession } from "#src/store/session/session.fixture";
import { useWorldMapStore } from "#src/store/world/map";
import { GameTextKey } from "genshin-text";
import { storeToRefs } from "pinia";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { computed, shallowRef } from "vue";

vi.mock(import("#src/services/exploration/readMondstadtExplorationAreas"));
vi.mock(import("#src/services/reputation/readMondstadtReputation"));
vi.mock(import("#src/services/reputation/readReputationFunctionTextIds"));
vi.mock(import("#src/services/transPoint/readOpenWorldTransPointRewards"));
vi.mock(import("#src/services/transPoint/readOpenWorldTransPointUnlocks"));
vi.mock(import("#src/services/world/readRegionData"));
vi.mock(import("#src/services/world/readRegionLandmarks"));

const createQuest = (questId: number): Quest => ({
  descriptionTextId: "",
  id: String(questId),
  kind: QuestKind.World,
  mainId: String(questId),
  offerTalkIds: [],
  parentQuestIds: [],
  rewards: [],
  steps: [{ id: "0", objectives: [{ count: 1, kind: QuestObjectiveKind.Defeat, targetIds: ["1"] }], textId: "" }],
  talks: [],
  titleTextId: "a",
});

describe(useWorldMapStore, () => {
  // The composables under test read Vue's API as the build auto-imports it, which the node environment does not, so
  // Its two globals are stubbed in as the build would provide them
  beforeEach(() => {
    vi.stubGlobal("computed", computed);
    vi.stubGlobal("shallowRef", shallowRef);
    vi.mocked(readRegionLandmarks).mockResolvedValue(regionLandmarks);
    vi.mocked(readMondstadtExplorationAreas).mockResolvedValue(explorationAreas);
    vi.mocked(readMondstadtReputation).mockResolvedValue(reputationCity);
    vi.mocked(readReputationFunctionTextIds).mockResolvedValue({});
    vi.mocked(readOpenWorldTransPointRewards).mockResolvedValue([]);
    vi.mocked(readOpenWorldTransPointUnlocks).mockResolvedValue([]);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  const REGION_ID = RegionId.Mondstadt;
  const REGION_DATA_BASE_URL = "";
  const GAME_DATA_BASE_URL = " ";
  const AREA_ID = "b";
  const WAYPOINT_ID = "40";
  const WAYPOINT_WEIGHT = 40;
  const TOTAL = 100;
  const THRESHOLD = 40;
  const REWARD_EXP = 200;
  const REWARD_MORA = 300;
  const REQUEST_QUEST_ID = 901;
  const REQUEST_EXP = 80;
  const REQUEST_MORA = 500;
  const REPUTATION_QUEST_ID = 902;
  const REPUTATION_QUEST_EXP = 120;
  const REPUTATION_QUEST_MORA = 700;
  // A Mondstadt reputation quest's parent the world carries, by its game id, bound to its own reward
  const REPUTATION_PARENT_ID = Number(QuestId.ReputationParent70123);
  const REPUTATION_PARENT_EXP = 90;
  const REPUTATION_PARENT_MORA = 400;
  const requestQuest = createQuest(REQUEST_QUEST_ID);
  const reputationQuest = createQuest(REPUTATION_QUEST_ID);
  const requestFinishedProgress: QuestProgress = { objectiveCounts: [], stepIndex: 1 };
  const epoch = Temporal.Instant.fromEpochMilliseconds(0);
  const startedProgress: QuestProgress = { objectiveCounts: [0], stepIndex: 0 };
  const rewardedReputation = { exp: REWARD_EXP, level: 1 };
  const rewardedWallet = { ...EMPTY_WALLET, [Currency.Mora]: REWARD_MORA };
  const requestedReputation = { exp: REQUEST_EXP, level: 1 };
  const requestedWallet = { ...EMPTY_WALLET, [Currency.Mora]: REQUEST_MORA };
  const startingReputation = { exp: 0, level: 1 };
  const NEXT_LEVEL_EXP = 1000;
  const TRANS_POINT_ID = 9;
  const TRANS_POINT_ADVENTURE_EXP = 20;
  const TRANS_POINT_PRIMOGEMS = 3;
  const transPointReward: TransPointReward = {
    adventureExp: TRANS_POINT_ADVENTURE_EXP,
    pointId: TRANS_POINT_ID,
    primogems: TRANS_POINT_PRIMOGEMS,
  };
  const transPointWallet = { ...EMPTY_WALLET, [Currency.Primogem]: TRANS_POINT_PRIMOGEMS };
  // A statue standing within the pointer's reach of the origin, where the character is
  const statue: StatueLandmark = {
    areaId: AREA_ID,
    heightOffset: 0,
    id: "c",
    kind: LandmarkKind.StatueOfTheSeven,
    modelId: LandmarkModelId.StatueMondstadt,
    position: { x: 20, z: 0 },
    rotation: 0,
  };
  // A Teleport Waypoint and a domain's entrance far from the origin, so the statue alone is in the pointer's reach
  // There
  const waypoint: WaypointLandmark = {
    areaId: AREA_ID,
    arrival: { heightOffset: 0, position: { x: 500, z: 0 }, rotation: 0 },
    heightOffset: 0,
    id: `${REGION_ID}-waypoint-${TRANS_POINT_ID}`,
    kind: LandmarkKind.TeleportWaypoint,
    modelId: LandmarkModelId.Waypoint,
    position: { x: 500, z: 0 },
    rotation: 0,
  };
  const domainEntrance: DomainEntranceLandmark = {
    areaId: AREA_ID,
    arrival: { heightOffset: 0, position: { x: 600, z: 0 }, rotation: 0 },
    domainKind: DomainKind.Blessing,
    entryId: 1,
    heightOffset: 0,
    id: "d",
    kind: LandmarkKind.DomainEntrance,
    position: { x: 600, z: 0 },
    rotation: 0,
    titleTextKey: GameTextKey.DomainEntrance24,
  };
  // The region's landmarks file holds the region's jump landmarks, which are all of its landmarks here
  const regionLandmarks: RegionLandmarks = { landmarks: [statue, waypoint, domainEntrance] };
  const explorationAreas: ExplorationArea[] = [
    {
      areaId: AREA_ID,
      doings: [{ id: WAYPOINT_ID, kind: ExplorationKind.Waypoint, weight: WAYPOINT_WEIGHT }],
      reputationRatio: 0,
      total: TOTAL,
    },
  ];
  const reputationCity: ReputationCity = {
    bounties: [],
    bountyTargets: [],
    explores: [
      {
        exploreId: 1,
        exploreProgress: THRESHOLD,
        reward: { exp: REWARD_EXP, items: [{ count: REWARD_MORA, id: MORA_ITEM_ID }] },
      },
    ],
    huntingRegions: [],
    levels: [
      {
        functionIds: [],
        goodsIds: [],
        level: 1,
        nextLevelExp: NEXT_LEVEL_EXP,
        requestGroupId: 1,
        reward: { exp: 0, items: [] },
      },
    ],
    quests: [
      {
        questId: REPUTATION_QUEST_ID,
        reward: { exp: REPUTATION_QUEST_EXP, items: [{ count: REPUTATION_QUEST_MORA, id: MORA_ITEM_ID }] },
      },
      {
        questId: REPUTATION_PARENT_ID,
        reward: { exp: REPUTATION_PARENT_EXP, items: [{ count: REPUTATION_PARENT_MORA, id: MORA_ITEM_ID }] },
      },
    ],
    requests: [
      {
        groupId: 1,
        questId: REQUEST_QUEST_ID,
        requestId: 1001,
        reward: { exp: REQUEST_EXP, items: [{ count: REQUEST_MORA, id: MORA_ITEM_ID }] },
        weight: 1,
      },
    ],
  };
  const catalogue = { regions: [{ areas: [], id: REGION_ID, name: "" }] };
  const worldOverrides = { catalogue, gameDataBaseUrl: GAME_DATA_BASE_URL, getWorldNow: () => epoch };
  // The character stands at the origin, where a revived team is jumped to the nearest unlocked waypoint from
  const CHARACTER_BODY = { position: { x: 0, z: 0 } };
  // The composable under test, given the landmarks already unlocked, with the Reputation and the wallet it pays into
  const createWorldMap = (
    savedUnlockedLandmarkIds: ReadonlySet<string> = new Set<string>(),
    savedRequestClaimedAts: readonly Temporal.Instant[] = [],
    characterBody = CHARACTER_BODY,
  ) => {
    const placedDoings = shallowRef<PlacedDoing[]>([]);
    const recordedDoingIds = shallowRef<ReadonlySet<string>>(new Set<string>());
    const worldSessionStore = startTestWorldSession(worldOverrides, {
      inventory: { ...EMPTY_INVENTORY },
      wallet: EMPTY_WALLET,
    });
    const { events } = worldSessionStore;
    const { wallet } = storeToRefs(worldSessionStore);
    const worldAdventureRankStore = useWorldAdventureRankStore();
    const gainWorldAdventureExp = vi
      .spyOn(worldAdventureRankStore, "gainWorldAdventureExp")
      .mockImplementation(() => {});
    const worldReputationStore = useWorldReputationStore();
    const worldMapStore = useWorldMapStore();
    worldReputationStore.start({
      bountyClaimedAts: [],
      reputation: startingReputation,
      requestClaimedAts: savedRequestClaimedAts,
    });
    worldMapStore.start(REGION_DATA_BASE_URL, savedUnlockedLandmarkIds, characterBody, []);
    // A landmark is activated from its prompt, which the player reaches only once the world's first frame is drawn
    worldSessionStore.markWorldReady();
    useWorldExploration({ placedDoings, recordedDoingIds, savedUnlockedLandmarkIds });
    const { jumpLandmarks, jumpPose, lockedJumpLandmarks, unlockedLandmarkIds, unlockedLandmarks } =
      storeToRefs(worldMapStore);
    const { reputation } = storeToRefs(worldReputationStore);
    return {
      activateLandmark: worldMapStore.activateLandmark,
      events,
      gainWorldAdventureExp,
      jumpLandmarks,
      jumpPose,
      lockedJumpLandmarks,
      reputation,
      unlockedLandmarkIds,
      unlockedLandmarks,
      wallet,
    };
  };

  test("crossing a threshold pays its reward once", async () => {
    expect.hasAssertions();

    const { activateLandmark, reputation, wallet } = createWorldMap();
    await flushReads();

    activateLandmark(statue.id);

    expect(reputation.value).toStrictEqual(rewardedReputation);
    expect(wallet.value).toStrictEqual(rewardedWallet);
  });

  test("reaching a passed threshold again pays nothing", async () => {
    expect.hasAssertions();

    // The statue is activated once, passing the threshold, and again: the second settle finds the percentage already
    // Held
    const { activateLandmark, reputation, wallet } = createWorldMap();
    await flushReads();

    activateLandmark(statue.id);
    activateLandmark(statue.id);

    expect(reputation.value).toStrictEqual(rewardedReputation);
    expect(wallet.value).toStrictEqual(rewardedWallet);
  });

  test("a finished request pays its reward once", async () => {
    expect.hasAssertions();

    const { events, reputation, wallet } = createWorldMap();
    await flushReads();

    events.emit("finishQuest", requestQuest, startedProgress, requestFinishedProgress);
    events.emit("finishQuest", requestQuest, requestFinishedProgress, requestFinishedProgress);

    expect(reputation.value).toStrictEqual(requestedReputation);
    expect(wallet.value).toStrictEqual(requestedWallet);
  });

  test("a request taken before the week's limit pays past it", async () => {
    expect.hasAssertions();

    const { events, reputation, wallet } = createWorldMap(
      undefined,
      Array.from({ length: REPUTATION_WEEKLY_CLAIM_LIMIT }, () => epoch),
    );
    await flushReads();

    events.emit("finishQuest", requestQuest, startedProgress, requestFinishedProgress);
    events.emit("finishQuest", requestQuest, requestFinishedProgress, requestFinishedProgress);

    expect(reputation.value).toStrictEqual(requestedReputation);
    expect(wallet.value).toStrictEqual(requestedWallet);
  });

  test("a finished reputation quest pays its reward once", async () => {
    expect.hasAssertions();

    const { events, reputation, wallet } = createWorldMap();
    await flushReads();

    events.emit("finishQuest", reputationQuest, startedProgress, requestFinishedProgress);
    events.emit("finishQuest", reputationQuest, requestFinishedProgress, requestFinishedProgress);

    expect(reputation.value).toStrictEqual({ exp: REPUTATION_QUEST_EXP, level: 1 });
    expect(wallet.value).toStrictEqual({ ...EMPTY_WALLET, [Currency.Mora]: REPUTATION_QUEST_MORA });
  });

  test("a finished Mondstadt reputation quest the world carries pays its reward once", async () => {
    expect.hasAssertions();

    expect(QuestIds).toContain(QuestId.ReputationParent70123);

    const { events, reputation, wallet } = createWorldMap();
    await flushReads();
    const parentQuest = createQuest(REPUTATION_PARENT_ID);

    events.emit("finishQuest", parentQuest, startedProgress, requestFinishedProgress);
    events.emit("finishQuest", parentQuest, requestFinishedProgress, requestFinishedProgress);

    expect(reputation.value).toStrictEqual({ exp: REPUTATION_PARENT_EXP, level: 1 });
    expect(wallet.value).toStrictEqual({ ...EMPTY_WALLET, [Currency.Mora]: REPUTATION_PARENT_MORA });
  });

  test("a request finished before the Reputation loads is paid once it has", async () => {
    expect.hasAssertions();

    // The Reputation is still pending when the request finishes, and its finish is not emitted again once it lands
    const reputationRead = Promise.withResolvers<ReputationCity>();
    vi.mocked(readMondstadtReputation).mockReturnValue(reputationRead.promise);
    const { events, reputation, wallet } = createWorldMap();
    await flushReads();

    events.emit("finishQuest", requestQuest, startedProgress, requestFinishedProgress);

    expect(reputation.value).toStrictEqual(startingReputation);

    reputationRead.resolve(reputationCity);
    await flushReads();

    expect(reputation.value).toStrictEqual(requestedReputation);
    expect(wallet.value).toStrictEqual(requestedWallet);
  });

  test("an unlock before the reads settle pays its threshold once", async () => {
    expect.hasAssertions();

    // Every read is still pending when the statue is unlocked, so the unlock lands before the areas, the regions and
    // The Reputation are in
    const regionRead = Promise.withResolvers<RegionLandmarks>();
    const explorationAreasRead = Promise.withResolvers<ExplorationArea[]>();
    const reputationRead = Promise.withResolvers<ReputationCity>();
    vi.mocked(readRegionLandmarks).mockReturnValue(regionRead.promise);
    vi.mocked(readMondstadtExplorationAreas).mockReturnValue(explorationAreasRead.promise);
    vi.mocked(readMondstadtReputation).mockReturnValue(reputationRead.promise);
    const { activateLandmark, reputation, wallet } = createWorldMap();

    activateLandmark(statue.id);
    regionRead.resolve(regionLandmarks);
    explorationAreasRead.resolve(explorationAreas);
    reputationRead.resolve(reputationCity);
    await flushReads();

    expect(reputation.value).toStrictEqual(rewardedReputation);
    expect(wallet.value).toStrictEqual(rewardedWallet);
  });

  test("an unlock made before the reads land is paid once they land", async () => {
    expect.hasAssertions();

    // The Reputation is the one read still pending when the statue is unlocked, the areas and the regions already in
    const reputationRead = Promise.withResolvers<ReputationCity>();
    vi.mocked(readMondstadtReputation).mockReturnValue(reputationRead.promise);
    const { activateLandmark, reputation, wallet } = createWorldMap();
    await flushReads();

    activateLandmark(statue.id);

    expect(reputation.value).toStrictEqual(startingReputation);

    reputationRead.resolve(reputationCity);
    await flushReads();

    expect(reputation.value).toStrictEqual(rewardedReputation);
    expect(wallet.value).toStrictEqual(rewardedWallet);
  });

  test("an unlocked waypoint is never pointed to", async () => {
    expect.hasAssertions();

    const { jumpLandmarks, lockedJumpLandmarks } = createWorldMap(new Set([statue.id]));
    await flushReads();

    // The statue is loaded and in reach of the origin, so the pointer would take it were it still locked
    expect(jumpLandmarks.value).toStrictEqual([statue, waypoint, domainEntrance]);
    expect(findPointedLandmark(lockedJumpLandmarks.value, { x: 0, z: 0 }, undefined)).toBeUndefined();
  });

  test("interacting with a locked waypoint unlocks it", async () => {
    expect.hasAssertions();

    const { activateLandmark, unlockedLandmarks } = createWorldMap();
    await flushReads();

    activateLandmark(waypoint.id);

    expect(unlockedLandmarks.value).toStrictEqual([waypoint]);
  });

  test("a quest step that names a waypoint finishes when it is unlocked", async () => {
    expect.hasAssertions();

    // The step names the waypoint by its transport point, as the quest data does, so the unlock is the Interact it
    // Finishes on
    const quest: Quest = {
      descriptionTextId: "",
      id: "a",
      kind: QuestKind.World,
      mainId: "a",
      offerTalkIds: [],
      parentQuestIds: [],
      rewards: [],
      steps: [
        {
          id: "a",
          objectives: [{ count: 1, kind: QuestObjectiveKind.Interact, targetIds: [String(TRANS_POINT_ID)] }],
          textId: "a",
        },
      ],
      talks: [],
      titleTextId: "",
    };
    const questEvents: QuestEvent[] = [];
    const { activateLandmark, events } = createWorldMap(new Set());
    events.on("questEvent", (questEvent) => {
      questEvents.push(questEvent);
    });
    await flushReads();

    activateLandmark(waypoint.id);

    const progress = questEvents.reduce<QuestProgress>(
      (questProgress, questEvent) => advanceQuest(quest, questProgress, questEvent),
      { objectiveCounts: [], stepIndex: 0 },
    );

    expect(progress).toStrictEqual({ objectiveCounts: [], stepIndex: 1 });
  });

  test("a quest event does not unlock a waypoint outright", async () => {
    expect.hasAssertions();

    // No quest step unlocks a waypoint outright, so an Interact on the point a step names leaves it locked.
    const { events, lockedJumpLandmarks, unlockedLandmarkIds } = createWorldMap(new Set());
    await flushReads();

    events.emit("questEvent", { kind: QuestObjectiveKind.Interact, targetId: String(TRANS_POINT_ID) });

    expect(unlockedLandmarkIds.value).toStrictEqual(new Set<string>());
    expect(lockedJumpLandmarks.value).toContainEqual(waypoint);
  });

  test("interacting with a locked domain entrance unlocks it", async () => {
    expect.hasAssertions();

    const { activateLandmark, lockedJumpLandmarks, unlockedLandmarkIds } = createWorldMap();
    await flushReads();

    expect(lockedJumpLandmarks.value).toContainEqual(domainEntrance);

    activateLandmark(domainEntrance.id);

    expect(unlockedLandmarkIds.value).toStrictEqual(new Set([domainEntrance.id]));
    expect(lockedJumpLandmarks.value).not.toContainEqual(domainEntrance);
  });

  test("an unlocked waypoint is offered as a jump", async () => {
    expect.hasAssertions();

    const { unlockedLandmarks } = createWorldMap(new Set([waypoint.id]));
    await flushReads();

    expect(unlockedLandmarks.value).toStrictEqual([waypoint]);
  });

  test("a team revived with two waypoints unlocked is jumped to the one nearer its character, not the first", async () => {
    expect.hasAssertions();

    // The first waypoint is nearer the origin, and the second nearer the character, so a jump from the origin picks the
    // First, and one from the character's own place picks the second
    const westWaypoint: WaypointLandmark = {
      ...waypoint,
      arrival: { ...waypoint.arrival, position: { x: -100, z: 0 } },
      id: `${REGION_ID}-waypoint-west`,
      position: { x: -100, z: 0 },
    };
    const eastWaypoint: WaypointLandmark = {
      ...waypoint,
      arrival: { ...waypoint.arrival, position: { x: 300, z: 0 } },
      id: `${REGION_ID}-waypoint-east`,
      position: { x: 300, z: 0 },
    };
    vi.mocked(readRegionLandmarks).mockResolvedValue({ landmarks: [westWaypoint, eastWaypoint] });
    const { events, jumpPose } = createWorldMap(new Set([eastWaypoint.id, westWaypoint.id]), [], {
      position: { x: 350, z: 0 },
    });
    await flushReads();
    events.emit("partyRevived");

    expect(jumpPose.value).toStrictEqual(computeJumpPose(eastWaypoint));
  });

  test("a team revived with no waypoint unlocked is not jumped", async () => {
    expect.hasAssertions();

    const { events, jumpPose } = createWorldMap();
    await flushReads();
    events.emit("partyRevived");

    expect(jumpPose.value).toBeUndefined();
  });

  test("a discovered Statue of the New Moon is a waypoint", async () => {
    expect.hasAssertions();

    // A Statue of the New Moon stands where other regions have a Statue of The Seven, and jumps to its own arrival
    const newMoonStatue: StatueOfTheNewMoonLandmark = {
      areaId: AREA_ID,
      arrival: { heightOffset: 0, position: { x: 700, z: 0 }, rotation: 0 },
      heightOffset: 0,
      id: "e",
      kind: LandmarkKind.StatueOfTheNewMoon,
      modelId: LandmarkModelId.StatueNewMoonFirst,
      position: { x: 700, z: 0 },
      rotation: 0,
    };
    vi.mocked(readRegionLandmarks).mockResolvedValue({ landmarks: [newMoonStatue] });
    const { activateLandmark, unlockedLandmarks } = createWorldMap();
    await flushReads();

    activateLandmark(newMoonStatue.id);

    expect(unlockedLandmarks.value).toStrictEqual([newMoonStatue]);
  });

  test("a hidden waypoint is not offered before its step", async () => {
    expect.hasAssertions();

    // The unlock table lists the waypoint's point and a quest step names it, so the waypoint is hidden until that step
    // Is reached
    vi.mocked(readOpenWorldTransPointUnlocks).mockResolvedValue([{ pointId: TRANS_POINT_ID, sceneId: 0 }]);
    const { lockedJumpLandmarks } = createWorldMap(new Set());
    const worldQuestsStore = useWorldQuestsStore();
    worldQuestsStore.quests = [createInteractQuest(TRANS_POINT_ID)];
    await flushReads();

    expect(lockedJumpLandmarks.value.map(({ id }) => id)).not.toContain(waypoint.id);

    worldQuestsStore.questProgressMap = new Map([[String(TRANS_POINT_ID), { objectiveCounts: [], stepIndex: 0 }]]);

    expect(lockedJumpLandmarks.value.map(({ id }) => id)).toContain(waypoint.id);
  });

  test("a locked waypoint is not offered as a place to revive", async () => {
    expect.hasAssertions();

    // The player is defeated beside the locked waypoint, with only the statue unlocked, which the revive takes instead
    const { unlockedLandmarks } = createWorldMap(new Set([statue.id]));
    await flushReads();

    expect(findNearestLandmark(unlockedLandmarks.value, waypoint.position)).toStrictEqual(statue);
  });

  test("the first unlock pays the waypoint's reward", async () => {
    expect.hasAssertions();

    vi.mocked(readOpenWorldTransPointRewards).mockResolvedValue([transPointReward]);
    const { activateLandmark, gainWorldAdventureExp, wallet } = createWorldMap();
    await flushReads();

    activateLandmark(waypoint.id);
    await flushReads();

    expect(wallet.value).toStrictEqual(transPointWallet);
    expect(gainWorldAdventureExp).toHaveBeenCalledExactlyOnceWith(TRANS_POINT_ADVENTURE_EXP);
  });

  test("a later unlock pays nothing again", async () => {
    expect.hasAssertions();

    vi.mocked(readOpenWorldTransPointRewards).mockResolvedValue([transPointReward]);
    const { activateLandmark, gainWorldAdventureExp, wallet } = createWorldMap(new Set([waypoint.id]));
    await flushReads();

    activateLandmark(waypoint.id);
    await flushReads();

    expect(wallet.value).toStrictEqual(EMPTY_WALLET);
    expect(gainWorldAdventureExp).not.toHaveBeenCalled();
  });

  test("first unlock of Windrise's statue", async () => {
    expect.hasAssertions();

    const statuePointId = 4;
    vi.mocked(readOpenWorldTransPointRewards).mockResolvedValue([
      { adventureExp: TRANS_POINT_ADVENTURE_EXP, pointId: statuePointId, primogems: TRANS_POINT_PRIMOGEMS },
    ]);
    const { activateLandmark, gainWorldAdventureExp, wallet } = createWorldMap();
    await flushReads();

    activateLandmark(`mondstadt-seven-statue-${statuePointId}`);
    await flushReads();

    expect(wallet.value).toStrictEqual(transPointWallet);
    expect(gainWorldAdventureExp).toHaveBeenCalledExactlyOnceWith(TRANS_POINT_ADVENTURE_EXP);
  });

  test("the first unlock of a domain entrance emits its entry id, and a later unlock emits nothing", async () => {
    expect.hasAssertions();

    const domainEntryUnlocked = vi.fn<(entryId: number) => void>();
    const { activateLandmark, events } = createWorldMap(new Set());
    events.on("domainEntryUnlocked", domainEntryUnlocked);
    await flushReads();

    activateLandmark(domainEntrance.id);
    activateLandmark(domainEntrance.id);

    expect(domainEntryUnlocked).toHaveBeenCalledExactlyOnceWith(domainEntrance.entryId);
  });

  test("the first unlock of a waypoint emits no domain entry", async () => {
    expect.hasAssertions();

    const domainEntryUnlocked = vi.fn<(entryId: number) => void>();
    const { activateLandmark, events } = createWorldMap(new Set());
    events.on("domainEntryUnlocked", domainEntryUnlocked);
    await flushReads();

    activateLandmark(waypoint.id);

    expect(domainEntryUnlocked).not.toHaveBeenCalled();
  });

  test("the world's start reads each region's landmarks file and no region's whole file", async () => {
    expect.hasAssertions();

    // The start reads the jump list from each region's landmarks file. A region's whole data file is read only once the
    // Player is in reach of it, which the start does not reach
    createWorldMap();
    await flushReads();

    expect(readRegionLandmarks).toHaveBeenCalledWith(REGION_DATA_BASE_URL, REGION_ID);
    expect(readRegionData).not.toHaveBeenCalled();
  });

  test("a region read a stopped world began settles into nothing once the world restarts", async () => {
    expect.hasAssertions();

    // The first start's region read is still pending when the world stops and starts again, so it lands after
    // The second start has read every region
    const staleRegionRead = Promise.withResolvers<RegionLandmarks>();
    vi.mocked(readRegionLandmarks).mockReturnValueOnce(staleRegionRead.promise);
    const worldSessionStore = startTestWorldSession(worldOverrides, {
      inventory: { ...EMPTY_INVENTORY },
      wallet: EMPTY_WALLET,
    });
    const worldMapStore = useWorldMapStore();
    worldMapStore.start(REGION_DATA_BASE_URL, new Set(), CHARACTER_BODY, []);
    worldSessionStore.stop();
    worldMapStore.stop();
    worldMapStore.start(REGION_DATA_BASE_URL, new Set(), CHARACTER_BODY, []);
    await flushReads();
    const { isJumpLandmarksLoaded, jumpLandmarks } = storeToRefs(worldMapStore);
    const loadedLandmarkCount = jumpLandmarks.value.length;

    staleRegionRead.resolve(regionLandmarks);
    await flushReads();

    expect(isJumpLandmarksLoaded.value).toBe(true);
    expect(jumpLandmarks.value).toHaveLength(loadedLandmarkCount);
  });

  test("a pin is kept with the player's progress", () => {
    expect.hasAssertions();

    const pin = { kind: MapPinKind.Star, name: "", x: 0, z: 0 };
    startTestWorldSession(worldOverrides, { inventory: { ...EMPTY_INVENTORY }, wallet: EMPTY_WALLET });
    const worldMapStore = useWorldMapStore();
    worldMapStore.start(REGION_DATA_BASE_URL, new Set(), CHARACTER_BODY, []);
    worldMapStore.mapPins = [pin];
    const worldSaveStore = useWorldSaveStore();
    const { mapPins } = worldSaveStore.toSave();
    worldMapStore.stop();
    worldMapStore.start(REGION_DATA_BASE_URL, new Set(), CHARACTER_BODY, mapPins ?? []);

    expect(worldMapStore.mapPins).toStrictEqual([pin]);
  });

  test("a session that stops before the rewards table lands neither unlocks the waypoint nor pays it", async () => {
    expect.hasAssertions();

    const rewardsRead = Promise.withResolvers<TransPointReward[]>();
    vi.mocked(readOpenWorldTransPointRewards).mockReturnValue(rewardsRead.promise);
    const { activateLandmark, gainWorldAdventureExp, unlockedLandmarkIds, wallet } = createWorldMap();
    await flushReads();
    const worldSessionStore = useWorldSessionStore();

    activateLandmark(waypoint.id);

    // What the save holds while the reward is still being read
    expect(unlockedLandmarkIds.value).toStrictEqual(new Set<string>());

    worldSessionStore.stop();
    rewardsRead.resolve([transPointReward]);
    await flushReads();

    expect(unlockedLandmarkIds.value).toStrictEqual(new Set<string>());
    expect(wallet.value).toStrictEqual(EMPTY_WALLET);
    expect(gainWorldAdventureExp).not.toHaveBeenCalled();
  });

  test("a waypoint activated twice before the rewards table lands is unlocked, paid and told of once", async () => {
    expect.hasAssertions();

    const rewardsRead = Promise.withResolvers<TransPointReward[]>();
    vi.mocked(readOpenWorldTransPointRewards).mockReturnValue(rewardsRead.promise);
    const { activateLandmark, events, gainWorldAdventureExp, unlockedLandmarkIds, wallet } = createWorldMap();
    const questEvents: QuestEvent[] = [];
    events.on("questEvent", (questEvent) => {
      questEvents.push(questEvent);
    });
    await flushReads();

    activateLandmark(waypoint.id);
    activateLandmark(waypoint.id);
    rewardsRead.resolve([transPointReward]);
    await flushReads();

    expect(unlockedLandmarkIds.value).toStrictEqual(new Set([waypoint.id]));
    expect(wallet.value).toStrictEqual(transPointWallet);
    expect(gainWorldAdventureExp).toHaveBeenCalledExactlyOnceWith(TRANS_POINT_ADVENTURE_EXP);
    expect(questEvents).toStrictEqual([
      { kind: QuestObjectiveKind.Interact, targetId: waypoint.id },
      { kind: QuestObjectiveKind.Interact, targetId: String(TRANS_POINT_ID) },
    ]);
  });
});

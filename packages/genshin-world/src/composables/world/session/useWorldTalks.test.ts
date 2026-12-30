import type { Talk } from "#src/models/dialogue/Talk";
import type { GcgPlayerLevel } from "#src/models/gcg/GcgPlayerLevel";
import type { OfferingLevel } from "#src/models/offering/OfferingLevel";
import type { OfferingProgressSave } from "#src/models/offering/OfferingProgressSave";
import type { QuestEvent } from "#src/models/quest/QuestEvent";
import type { Resident } from "#src/models/world/Resident";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { readRegionDataFile } from "#src/composables/readRegionDataFile.test";
import { useWorldTalks } from "#src/composables/world/session/useWorldTalks";
import { OfferingKind } from "#src/models/offering/OfferingKind";
import { QuestObjectiveKind } from "#src/models/quest/QuestObjectiveKind";
import { ScreenKind } from "#src/models/screen/ScreenKind";
import { TALK } from "#src/services/dialogue/constants.test";
import { GCG_OPEN_ADVENTURE_RANK } from "#src/services/gcg/constants";
import { readGcgLevels } from "#src/services/gcg/readGcgLevels";
import { GCG_TUTORIAL_QUEST_ID } from "#src/services/quest/constants";
import { readStandingTalks } from "#src/services/resident/readStandingTalks";
import { flushReads } from "#src/services/shared/flushReads.test";
import { startTestAdventureRank } from "#src/store/progression/adventureRank.fixture";
import { finishTestMainQuests } from "#src/store/progression/quests.fixture";
import { useWorldInteractionStore } from "#src/store/session/interaction";
import { useWorldScreenStore } from "#src/store/session/screen";
import { useWorldSessionStore } from "#src/store/session/session";
import { startTestWorldSession } from "#src/store/session/session.fixture";
import { useWorldReachStore } from "#src/store/world/reach";
import { takeOne } from "@esposter/shared";
import { storeToRefs } from "pinia";
import { describe, expect, test, vi } from "vitest";
import { shallowRef } from "vue";

vi.mock(import("#src/services/gcg/readGcgLevels"));
vi.mock(import("#src/services/resident/readStandingTalks"));
vi.mock(import("#src/services/resident/StandingTalkTextLoaderMap"));

// The options the talks read, as fixtures of the world. A test overrides only the option it is about
const talkOptions = (
  overrides: Partial<Parameters<typeof useWorldTalks>[0]> = {},
): Parameters<typeof useWorldTalks>[0] => ({
  claimKatheryneBonus: () => undefined,
  getCardGameExp: () => 0,
  getGameClockMinutes: () => undefined,
  getResidents: () => [],
  getResidentSpot: () => undefined,
  grantRewards: () => undefined,
  offeringProgressMap: shallowRef(new Map()),
  ...overrides,
});

// Mondstadt's residents as its region file seats them, read with the real card game levels, at an Adventure Rank with
// The tutorial finished
const useMondstadtTalks = async (adventureRank: number) => {
  const { readGcgLevels: readRealGcgLevels } = await vi.importActual<{ readGcgLevels: typeof readGcgLevels }>(
    "#src/services/gcg/readGcgLevels",
  );
  vi.mocked(readGcgLevels).mockResolvedValue(await readRealGcgLevels(GAME_DATA_LOCAL_BASE_URL));
  vi.mocked(readStandingTalks).mockResolvedValue([]);
  const { residents } = await readRegionDataFile("mondstadt");
  const worldSessionStore = startTestWorldSession({ gameDataBaseUrl: GAME_DATA_LOCAL_BASE_URL });
  startTestAdventureRank(adventureRank);
  finishTestMainQuests(Number(GCG_TUTORIAL_QUEST_ID));
  const talks = useWorldTalks(talkOptions({ getResidents: () => residents }));
  worldSessionStore.markWorldReady();
  await flushReads();
  return talks;
};

describe(useWorldTalks, () => {
  const DUEL_GAME_ID = 1;
  const OPENING_LEVEL = 2;
  const TALK_ID = "talkId";
  // Made-up levels: the first from no EXP, then the second from the EXP that opens the duel's game
  const PLAYER_LEVELS: GcgPlayerLevel[] = [
    { exp: 0, level: 1 },
    { exp: 1, level: OPENING_LEVEL },
  ];
  const RESIDENT: Resident = {
    areaId: "areaId",
    duelGameId: DUEL_GAME_ID,
    id: "id",
    nameTextId: "nameTextId",
    talkId: TALK_ID,
  };

  // A resident seated at the duel, with the card game's EXP the player holds, read as the world opens. A test names the
  // Residents, the world's tables and the talk options it is about
  const useSeatedTalks = (
    cardGameExp: number,
    {
      closeScreen = vi.fn<() => void>(),
      residents = [RESIDENT],
      sessionOverrides,
      standingTalks = [] as Talk[],
      talkOverrides,
    }: {
      closeScreen?: () => void;
      residents?: Resident[];
      sessionOverrides?: Parameters<typeof startTestWorldSession>[0];
      standingTalks?: Talk[];
      talkOverrides?: Partial<Parameters<typeof useWorldTalks>[0]>;
    } = {},
  ) => {
    vi.mocked(readGcgLevels).mockResolvedValue({
      challengerGames: { 0: [{ gameId: DUEL_GAME_ID, level: OPENING_LEVEL }] },
      playerLevelLocks: [],
      playerLevels: PLAYER_LEVELS,
    });
    vi.mocked(readStandingTalks).mockResolvedValue(standingTalks);
    const worldSessionStore = startTestWorldSession(sessionOverrides);
    startTestAdventureRank(GCG_OPEN_ADVENTURE_RANK);
    finishTestMainQuests(Number(GCG_TUTORIAL_QUEST_ID));
    const worldReachStore = useWorldReachStore();
    worldReachStore.start(() => ({ x: 0, z: 0 }));
    const worldScreenStore = useWorldScreenStore();
    vi.spyOn(worldScreenStore, "closeScreen").mockImplementation(closeScreen);
    const talks = useWorldTalks(
      talkOptions({ getCardGameExp: () => cardGameExp, getResidents: () => residents, ...talkOverrides }),
    );
    worldSessionStore.markWorldReady();
    return talks;
  };

  // Marjorie and Ellin, seated on Mondstadt's residents by their talks, and the duel each seat is at. Their games are
  // At the first Player Level, so the rank is the only gate left to them once the tutorial is finished
  const MARJORIE_TALK_ID = "40172";
  const MARJORIE_RESIDENT_ID = "1435";
  const MARJORIE_DUEL_GAME_ID = 1021;
  const ELLIN_TALK_ID = "6970401";
  const ELLIN_DUEL_GAME_ID = 1031;

  test("the standing talks are read once the world is ready, not as it opens", async () => {
    expect.hasAssertions();

    vi.mocked(readStandingTalks).mockClear();
    vi.mocked(readStandingTalks).mockResolvedValue([]);
    const worldSessionStore = startTestWorldSession();
    useWorldTalks(talkOptions({ getResidents: () => [RESIDENT] }));

    await flushReads();

    expect(readStandingTalks).not.toHaveBeenCalled();

    worldSessionStore.markWorldReady();

    await flushReads();

    expect(readStandingTalks).toHaveBeenCalledTimes(1);
  });

  test("a talk that ends is a talk-to for the quests in progress and returns to the world", async () => {
    expect.hasAssertions();

    const closeScreen = vi.fn<() => void>();
    const questEvents: QuestEvent[] = [];
    const standingTalks: Talk[] = [{ ...TALK, id: TALK_ID, npcIds: [] }];
    const talks = useSeatedTalks(1, { closeScreen, standingTalks });
    const worldSessionStore = useWorldSessionStore();
    worldSessionStore.events.on("questEvent", (questEvent) => {
      questEvents.push(questEvent);
    });
    await flushReads();
    talks.beginTalk(TALK_ID);
    talks.endTalk();

    expect(questEvents).toStrictEqual([{ kind: QuestObjectiveKind.TalkTo, targetId: TALK_ID }]);
    expect(closeScreen).toHaveBeenCalledTimes(1);
  });

  test("a game opens once the Player Level reaches its level", async () => {
    expect.hasAssertions();

    const talks = useSeatedTalks(1);
    await flushReads();

    expect(talks.getTalkDuelGameId(TALK_ID)).toBe(DUEL_GAME_ID);
  });

  test("a game above the Player Level is not offered", async () => {
    expect.hasAssertions();

    const talks = useSeatedTalks(0);
    await flushReads();

    expect(talks.getTalkDuelGameId(TALK_ID)).toBeUndefined();
  });

  test("marjorie's and ellin's duels are not offered below adventure rank 32", async () => {
    expect.hasAssertions();

    const talks = await useMondstadtTalks(GCG_OPEN_ADVENTURE_RANK - 1);

    expect([talks.getTalkDuelGameId(MARJORIE_TALK_ID), talks.getTalkDuelGameId(ELLIN_TALK_ID)]).toStrictEqual([
      undefined,
      undefined,
    ]);
  });

  test("marjorie's and ellin's duels are offered from adventure rank 32", async () => {
    expect.hasAssertions();

    const talks = await useMondstadtTalks(GCG_OPEN_ADVENTURE_RANK);

    expect([talks.getTalkDuelGameId(MARJORIE_TALK_ID), talks.getTalkDuelGameId(ELLIN_TALK_ID)]).toStrictEqual([
      MARJORIE_DUEL_GAME_ID,
      ELLIN_DUEL_GAME_ID,
    ]);
  });

  test("marjorie's Souvenir Shop is a dialogue until the Frostbearing Tree is at its last level, and a shop once it is", async () => {
    expect.hasAssertions();

    const MIDDLE_LEVEL = 2;
    const LAST_LEVEL = 3;
    const offeringProgressMap = shallowRef(new Map<string, OfferingProgressSave>());
    const frostbearingTreeLevels: OfferingLevel[] = [
      { items: [], level: 1, rewards: [] },
      { items: [], level: MIDDLE_LEVEL, rewards: [] },
      { items: [], level: LAST_LEVEL, rewards: [] },
    ];
    const talks = useSeatedTalks(1, {
      residents: [{ ...RESIDENT, id: MARJORIE_RESIDENT_ID, talkId: MARJORIE_TALK_ID }],
      sessionOverrides: { frostbearingTreeLevels },
      standingTalks: [{ ...TALK, id: MARJORIE_TALK_ID, npcIds: [] }],
      talkOverrides: {
        getGameClockMinutes: () => 0,
        getResidentSpot: () => ({ position: { x: 0, z: 0 }, rotation: 0 }),
        offeringProgressMap,
      },
    });
    const worldInteractionStore = useWorldInteractionStore();
    const { dispatchInteraction } = worldInteractionStore;
    const worldScreenStore = useWorldScreenStore();
    const { screenKind } = storeToRefs(worldScreenStore);
    await flushReads();
    const marjorie = takeOne(talks.residentInteractables.value, 0);

    dispatchInteraction(marjorie);

    expect(screenKind.value).toBe(ScreenKind.Dialogue);

    offeringProgressMap.value = new Map([[OfferingKind.FrostbearingTree, { heldCounts: {}, level: MIDDLE_LEVEL }]]);
    dispatchInteraction(marjorie);

    expect(screenKind.value).toBe(ScreenKind.Dialogue);

    offeringProgressMap.value = new Map([[OfferingKind.FrostbearingTree, { heldCounts: {}, level: LAST_LEVEL }]]);
    dispatchInteraction(marjorie);

    expect(screenKind.value).toBe(ScreenKind.Shop);
  });
});

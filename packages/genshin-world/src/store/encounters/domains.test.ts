import type { ArtifactRarityData } from "#src/models/artifact/ArtifactRarityData";
import type { DomainChallengeLevel } from "#src/models/domains/DomainChallengeLevel";
import type { DomainChallengeLevelMap } from "#src/models/domains/DomainChallengeLevelMap";
import type { DomainSchedule } from "#src/models/domains/DomainSchedule";
import type { Enemy } from "#src/models/enemy/Enemy";
import type { ReliquaryPieceData } from "#src/models/reliquary/ReliquaryPieceData";
import type { ReliquaryPieceEntry } from "#src/models/reliquary/ReliquaryPieceEntry";
import type { ReliquarySetData } from "#src/models/reliquary/ReliquarySetData";
import type { WorldStaticTables } from "#src/models/world/WorldStaticTables";
import type { readWeeklyBossDomains } from "#src/services/domains/readWeeklyBossDomains";
import type { DomainEntranceLandmark } from "#src/services/world/DomainEntranceLandmark";

import { ArtifactSlot } from "#src/models/artifact/ArtifactSlot";
import { Attribute } from "#src/models/character/Attribute";
import { DomainKind } from "#src/models/domains/DomainKind";
import { DomainLevelState } from "#src/models/domains/DomainLevelState";
import { EnemyKindId } from "#src/models/enemy/EnemyKindId";
import { EnemyState } from "#src/models/enemy/EnemyState";
import { Currency } from "#src/models/inventory/Currency";
import { LandmarkKind } from "#src/models/world/LandmarkKind";
import { STORMTERROR_FINALE_ATTACK } from "#src/services/bosses/constants";
import { createTestBoss } from "#src/services/bosses/createTestBoss.test";
import { ARTIFACT_SLOT_ORDER } from "#src/services/character/constants";
import { readGameDataEntry } from "#src/services/data/readGameDataEntry";
import { computeDomainScenePose } from "#src/services/domains/computeDomainScenePose";
import { getDroppedItemDefinition } from "#src/services/inventory/getDroppedItemDefinition";
import { computeJumpPose } from "#src/services/map/computeJumpPose";
import { flushReads } from "#src/services/shared/flushReads.test";
import { createWorldClock } from "#src/services/time/createWorldClock.test";
import { startTestWorldCombat } from "#src/store/encounters/combat.fixture";
import { useWorldDomainsStore } from "#src/store/encounters/domains";
import { startTestAdventureRank } from "#src/store/progression/adventureRank.fixture";
import { useWorldFriendshipStore } from "#src/store/progression/friendship";
import { useWorldRecordsStore } from "#src/store/session/records";
import { useWorldSaveStore } from "#src/store/session/save";
import { useWorldScreenStore } from "#src/store/session/screen";
import { useWorldSessionStore } from "#src/store/session/session";
import { worldTables } from "#src/store/session/worldTables.fixture";
import { useWorldMapStore } from "#src/store/world/map";
import { MILLISECONDS_PER_SECOND, takeOne } from "@esposter/shared";
import { ItemCategory } from "genshin-interface";
import { GameTextKey } from "genshin-text";
import { storeToRefs } from "pinia";
import { describe, expect, test, vi } from "vitest";

// @ts-expect-error -- Vitest erases a generic mock's type parameter, so the reader is never assignable to its mock
vi.mock(import("#src/services/data/readGameDataEntry"), async (importOriginal) => {
  const original = await importOriginal();
  return { readGameDataEntry: vi.fn<typeof original.readGameDataEntry>(original.readGameDataEntry) };
});
vi.mock(import("#src/services/domains/readWeeklyBossDomains"), () => ({
  readWeeklyBossDomains: vi.fn<typeof readWeeklyBossDomains>(() =>
    Promise.resolve({ "1006": { levels: [{ dungeonId: 1, enemyLevel: 1, recommendedRank: 40 }] } }),
  ),
}));

// A weekly boss's trounce entrance, with the made-up placement a test needs and the production entry id
const createDomainEntrance = (): DomainEntranceLandmark => ({
  areaId: "mondstadt",
  arrival: { heightOffset: 1, position: { x: 600, z: 0 }, rotation: 0 },
  domainKind: DomainKind.Trounce,
  entryId: 1006,
  heightOffset: 1,
  id: "id",
  kind: LandmarkKind.DomainEntrance,
  position: { x: 600, z: 0 },
  rotation: 0,
  titleTextKey: GameTextKey.DomainEntrance24,
});

// A boss in the arena's camp, staggered by its shield's break
const createBrokenBoss = (campId: string): Enemy => createTestBoss({ campId, poise: 0, state: EnemyState.Stagger });

describe(useWorldDomainsStore, () => {
  const DOMAIN_ID = "2";
  // The level each entry's challenge runs in the tests: one Stormterror Dvalin wave, which its one defeat ends
  const stormterrorLevel: DomainChallengeLevel = {
    defeatTarget: 1,
    timeLimitSeconds: Number.POSITIVE_INFINITY,
    waves: [[{ count: 1, enemyKindId: EnemyKindId.StormterrorDvalin, name: "name" }]],
  };

  const createDomains = (
    clock = createWorldClock(Temporal.Instant.fromEpochMilliseconds(0)),
    tables: Partial<WorldStaticTables> = {},
  ) => {
    // The challenge levels the tests enter, made up with the one enemy each fight needs: the weekly boss's at rank 40,
    // And the Domain of Forgery's at rank 15 that the day tests open
    const domainChallengeLevels: DomainChallengeLevelMap = {
      "2": { "15": stormterrorLevel },
      "1006": { "40": stormterrorLevel },
    };
    startTestWorldCombat({ session: { getWorldNow: clock.getWorldNow, worldNow: clock.worldNow, ...tables } });
    const worldSessionStore = useWorldSessionStore();
    const { events } = worldSessionStore;
    startTestAdventureRank(40);
    const worldMapStore = useWorldMapStore();
    const entrance = createDomainEntrance();
    worldMapStore.jumpLandmarks = [entrance];
    worldMapStore.unlockedLandmarkIds = new Set([entrance.id]);
    const jumpTo = vi.spyOn(worldMapStore, "jumpTo").mockImplementation(() => {});
    const worldScreenStore = useWorldScreenStore();
    const closeScreen = vi.spyOn(worldScreenStore, "closeScreen").mockImplementation(() => {});
    const worldRecordsStore = useWorldRecordsStore();
    worldRecordsStore.records.domainChallengeLevels = domainChallengeLevels;
    const worldDomainsStore = useWorldDomainsStore();
    const { start: startDomains } = worldDomainsStore;
    startDomains({ clearedDomainIds: new Set<string>() });
    return { closeScreen, domains: worldDomainsStore, events, jumpTo };
  };

  const domainEntrance = createDomainEntrance();
  // A Domain of Forgery open on Mondays, and on Sundays like every one
  const forgeryEntrance: DomainEntranceLandmark = { ...domainEntrance, domainKind: DomainKind.Forgery, entryId: 2 };
  const forgerySchedule: DomainSchedule = {
    artifactSetIds: [],
    kind: DomainKind.Forgery,
    levels: [
      {
        disorder: "",
        dungeonId: 1,
        enemyLevel: 1,
        recommendedRank: 15,
        resinCost: 0,
        scheduledDaysOfWeek: [1],
        treeArtifacts: [],
        treeRewards: [],
      },
    ],
  };
  // The epoch falls on a Thursday on the server's clock, so the fifth day on is a Monday and the sixth a Tuesday
  const monday = Temporal.Instant.fromEpochMilliseconds(0).add({ hours: 4 * 24 });
  const tuesday = monday.add({ hours: 24 });
  const openForgery = async (clock: ReturnType<typeof createWorldClock>) => {
    vi.mocked(readGameDataEntry).mockResolvedValue(forgerySchedule);
    const { domains } = createDomains(clock);
    domains.openDomain(forgeryEntrance);
    await flushReads();
    return domains;
  };
  // A made-up set with one piece of each slot at the rarity, and the stat tables a piece rolls its affixes from. Its
  // Tree draws one artifact on each claim, which the bag holds no room for once the one room of its tab is taken
  const SET_ID = 10_030;
  const RARITY = 5;
  const TREE_CLAIM_RESIN = 20;
  const PIECE_NAME_TEXT_ID = "";
  const SET_NAME_TEXT_ID = " ";
  const names = { [PIECE_NAME_TEXT_ID]: "", [SET_NAME_TEXT_ID]: " " };
  const pieces: ReliquaryPieceData[] = ARTIFACT_SLOT_ORDER.flatMap((slot, slotIndex) =>
    [3, 4].map((startingMinorCount, countIndex) => ({
      itemId: 100_000 + slotIndex * 2 + countIndex,
      nameTextId: PIECE_NAME_TEXT_ID,
      rank: 10,
      rarity: RARITY,
      slot,
      startingMinorCount,
    })),
  );
  const reliquaryPieceEntryMap = new Map<number, ReliquaryPieceEntry>(
    pieces.map((piece) => [piece.itemId, { ...piece, setId: SET_ID }]),
  );
  const rarityData: ArtifactRarityData = {
    affixLevels: [],
    baseExperience: 1,
    levelExperiences: [100],
    maxLevel: 0,
    minorAffixGroups: [
      { attribute: Attribute.Attack, values: [10] },
      { attribute: Attribute.Defense, values: [20] },
      { attribute: Attribute.ElementalMastery, values: [30] },
      { attribute: Attribute.EnergyRecharge, values: [40] },
      { attribute: Attribute.CriticalRate, values: [50] },
    ],
    rarity: RARITY,
  };
  const treeTables: Partial<WorldStaticTables> = {
    artifactMainAffixPools: [
      { attributes: [Attribute.CriticalRate], slot: ArtifactSlot.CircletOfLogos },
      { attributes: [Attribute.Health], slot: ArtifactSlot.FlowerOfLife },
      { attributes: [Attribute.PhysicalDamageBonus], slot: ArtifactSlot.GobletOfEonothem },
      { attributes: [Attribute.Attack], slot: ArtifactSlot.PlumeOfDeath },
      { attributes: [Attribute.ElementalMastery], slot: ArtifactSlot.SandsOfEon },
    ],
    statTables: { ...worldTables.statTables, artifactRarityDataMap: new Map([[RARITY, rarityData]]) },
    itemRooms: { [ItemCategory.Artifact]: 1 },
    nameText: names,
    reliquaryPieceEntryMap,
    reliquarySets: [
      { id: SET_ID, nameTextId: SET_NAME_TEXT_ID, needCounts: [2, 4], pieces } satisfies ReliquarySetData,
    ],
  };
  // The Domain of Forgery above with a tree that draws one artifact of the set on each claim, and no chance of a second
  const treeSchedule: DomainSchedule = {
    ...forgerySchedule,
    artifactSetIds: [SET_ID],
    levels: [
      { ...takeOne(forgerySchedule.levels, 0), treeArtifacts: [{ chance: 0, guaranteedCount: 1, rarity: RARITY }] },
    ],
  };

  test("starts with the saved cleared domains and collects them into the save", () => {
    expect.hasAssertions();

    createDomains();
    const worldDomainsStore = useWorldDomainsStore();
    const { clearedDomainIds } = storeToRefs(worldDomainsStore);
    const { start } = worldDomainsStore;
    const worldSaveStore = useWorldSaveStore();
    const { toSave } = worldSaveStore;
    start({ clearedDomainIds: new Set([DOMAIN_ID]) });

    expect(clearedDomainIds.value).toStrictEqual(new Set([DOMAIN_ID]));
    expect(toSave().clearedDomains).toStrictEqual([DOMAIN_ID]);
  });

  test("collects a domain cleared in the session, and no domains while none is cleared", () => {
    expect.hasAssertions();

    createDomains();
    const worldDomainsStore = useWorldDomainsStore();
    const { clearedDomainIds } = storeToRefs(worldDomainsStore);
    const { start } = worldDomainsStore;
    const worldSaveStore = useWorldSaveStore();
    const { toSave } = worldSaveStore;
    start({ clearedDomainIds: new Set() });

    expect(toSave().clearedDomains).toStrictEqual([]);

    clearedDomainIds.value = new Set([DOMAIN_ID]);

    expect(toSave().clearedDomains).toStrictEqual([DOMAIN_ID]);
  });

  test("a second session starts from none of the domain the first one entered", async () => {
    expect.hasAssertions();

    const { domains } = createDomains();

    await expect(domains.quickChallengeDomain(domainEntrance, 40, true)).resolves.toBe(true);
    expect(domains.domainArena).toBeDefined();

    domains.start({ clearedDomainIds: new Set<string>() });

    expect(domains.domainArena).toBeUndefined();
  });

  test("a broken shield moves Stormterror's fight on, and each phase's transition attack is returned as it ends", async () => {
    expect.hasAssertions();

    const { domains, events } = createDomains();

    // The quick challenge reads the weekly schedule, then enters the tier the rank of 40 reaches and starts
    // The fight there
    await expect(domains.quickChallengeDomain(domainEntrance, 40, true)).resolves.toBe(true);

    const campId = takeOne(domains.domainCamps, 0).id;
    const step = () =>
      domains.stepDomainChallenge({ deltaMilliseconds: MILLISECONDS_PER_SECOND, isPartyDown: false, isPlaying: true });

    expect(step()).toStrictEqual([]);

    events.emit("shieldBreak", createBrokenBoss(campId));

    // Phase 1 allows one shield break, so the first break ends it and its transition attack starts
    expect(step()).toStrictEqual([STORMTERROR_FINALE_ATTACK]);

    // Phase 2 allows three breaks in total, so the second break is the second of the three and moves nothing
    events.emit("shieldBreak", createBrokenBoss(campId));

    expect(step()).toStrictEqual([]);

    events.emit("shieldBreak", createBrokenBoss(campId));

    expect(step()).toStrictEqual([STORMTERROR_FINALE_ATTACK]);
  });

  test("entering a domain fades into its scene", async () => {
    expect.hasAssertions();

    const { domains, jumpTo } = createDomains();

    await expect(domains.quickChallengeDomain(domainEntrance, 40, true)).resolves.toBe(true);
    expect(jumpTo).toHaveBeenCalledExactlyOnceWith(computeDomainScenePose(domainEntrance.arrival));
  });

  test("a weekly boss challenged from the handbook opens the world once its fight has started", async () => {
    expect.hasAssertions();

    const { closeScreen, domains } = createDomains();
    await domains.challengeWeeklyBoss(domainEntrance);

    expect(closeScreen).toHaveBeenCalledTimes(1);
  });

  test("a level entered from a domain's screen leaves the screen for the world", async () => {
    expect.hasAssertions();

    const { closeScreen, domains } = createDomains();
    await domains.quickChallengeDomain(domainEntrance, 40, true);
    domains.enterDomainLevel(1006);

    expect(closeScreen).toHaveBeenCalledTimes(1);
  });

  test("leaving a domain fades back to its entrance", async () => {
    expect.hasAssertions();

    const { domains, jumpTo } = createDomains();
    await domains.quickChallengeDomain(domainEntrance, 40, true);
    domains.leaveDomain();

    expect(domains.domainArena).toBeUndefined();
    expect(jumpTo).toHaveBeenLastCalledWith(computeJumpPose(domainEntrance));
  });

  test("its row closes when the game day turns on a day it is not open", async () => {
    expect.hasAssertions();

    const clock = createWorldClock(monday);
    const domains = await openForgery(clock);

    expect(domains.domainLevelRows.map(({ state }) => state)).toStrictEqual([DomainLevelState.Open]);

    clock.moveTo(tuesday);

    expect(domains.domainLevelRows.map(({ state }) => state)).toStrictEqual([DomainLevelState.Closed]);
  });

  test("a level is entered on a day it is open, and not once the game day has turned", async () => {
    expect.hasAssertions();

    const clock = createWorldClock(monday);
    const domains = await openForgery(clock);
    clock.moveTo(tuesday);
    domains.enterDomain(1);

    expect(domains.domainArena).toBeUndefined();

    clock.moveTo(monday);
    domains.enterDomain(1);

    expect(domains.domainArena).toBeDefined();
  });

  test("a tree claim is paid into a bag with room for its artifact, and refused with none, keeping the resin and the tree", async () => {
    expect.hasAssertions();

    vi.mocked(readGameDataEntry).mockResolvedValue(treeSchedule);
    const clock = createWorldClock(monday);
    const { domains } = createDomains(clock, treeTables);
    domains.openDomain(forgeryEntrance);
    await flushReads();
    domains.enterDomain(1);
    const worldFriendshipStore = useWorldFriendshipStore();
    worldFriendshipStore.friendshipLevels = [{ exp: 0, level: 1 }];
    const worldSessionStore = useWorldSessionStore();
    const { inventory, wallet } = storeToRefs(worldSessionStore);
    const claim = { claimCount: 1, condensedResinCount: 0, resin: TREE_CLAIM_RESIN };
    // Arms a claim: the tree is raised, and the wallet holds the resin one claim takes
    const armTreeClaim = () => {
      domains.isDomainTreeRaised = true;
      worldSessionStore.setWallet({ ...wallet.value, [Currency.OriginalResin]: TREE_CLAIM_RESIN });
    };
    // The success control: with the artifact tab's room free, the same claim bags its artifact and lowers the tree
    armTreeClaim();
    domains.chooseDomainTreeClaim(claim, clock.worldNow.value);

    expect(inventory.value.items).toHaveLength(1);
    expect(domains.isDomainTreeRaised).toBe(false);

    armTreeClaim();
    // The one room of the artifact tab, taken by a piece the bag holds
    const heldPiece = takeOne(pieces, 0);
    worldSessionStore.setInventory({
      items: [
        {
          artifact: {
            experience: 0,
            isLocked: false,
            itemId: heldPiece.itemId,
            level: 0,
            mainAffix: Attribute.Health,
            minorAffixes: [],
            rarity: RARITY,
            setId: SET_ID,
            slot: heldPiece.slot,
          },
          definition: getDroppedItemDefinition(heldPiece.itemId, names, new Map(), new Map(), reliquaryPieceEntryMap),
          id: 0,
          quantity: 1,
        },
      ],
      nextId: 1,
      quickSwapItemIds: [],
    });
    const heldInventory = inventory.value;
    const heldWallet = wallet.value;

    domains.chooseDomainTreeClaim(claim, clock.worldNow.value);

    expect(wallet.value).toStrictEqual(heldWallet);
    expect(inventory.value).toStrictEqual(heldInventory);
    expect(domains.isDomainTreeRaised).toBe(true);
  });
});

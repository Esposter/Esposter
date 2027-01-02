import type { Artifact } from "#src/models/artifact/Artifact";
import type { Character } from "#src/models/character/Character";
import type { CharacterSave } from "#src/models/character/CharacterSave";
import type { TalentLevels } from "#src/models/character/TalentLevels";
import type { PartySave } from "#src/models/party/PartySave";
import type { GenshinSave } from "#src/models/save/GenshinSave";
import type { Weapon } from "#src/models/weapon/Weapon";
import type { WeaponData } from "#src/models/weapon/WeaponData";

import { ArchiveSection } from "#src/models/archive/ArchiveSection";
import { ArtifactSlot } from "#src/models/artifact/ArtifactSlot";
import { Attribute } from "#src/models/character/Attribute";
import { CombatTalent } from "#src/models/character/CombatTalent";
import { FishingStockType } from "#src/models/fishing/FishingStockType";
import { Currency } from "#src/models/inventory/Currency";
import { DestroyRule } from "#src/models/inventory/DestroyRule";
import { InventoryItemKind } from "#src/models/inventory/InventoryItemKind";
import { MapPinKind } from "#src/models/map/MapPinKind";
import { BlossomKind } from "#src/models/originalResin/BlossomKind";
import { QuestId } from "#src/models/quest/QuestId";
import { RegionId } from "#src/models/shared/RegionId";
import { WeaponType } from "#src/models/weapon/WeaponType";
import { COMMISSION_UNLOCK_RANK, COMMISSIONS_PER_DAY } from "#src/services/commission/constants";
import { checkIsExpeditionReturned } from "#src/services/expedition/checkIsExpeditionReturned";
import { getFishingStockKey } from "#src/services/fishing/getFishingStockKey";
import { EMPTY_CURRENCIES } from "#src/services/inventory/constants";
import { EMPTY_GENSHIN_SAVE } from "#src/services/save/constants";
import { readGenshinSave } from "#src/services/save/readGenshinSave";
import { roundTripGenshinSave } from "#src/services/save/roundTripGenshinSave.fixture";
import { ItemCategory } from "genshin-interface";
import { BannerKind } from "genshin-interface/save";
import { describe, expect, test } from "vitest";

// What a visit writes back for a save: the prologue's first Archon quest is started for a player who has not finished
// It, as the quests are read
const withPrologueQuest = (save: GenshinSave): GenshinSave => ({
  ...save,
  quests: { ...save.quests, [QuestId.WanderersTrail]: { objectiveCounts: [], stepIndex: 0 } },
});

describe(readGenshinSave, () => {
  const ACHIEVEMENT_ID = "5";
  // A Living Being defeated and its entry opened in the Archive, the defeat counted once
  const ARCHIVE_ENTRY_ID = 1;
  const ARCHIVE_KILL_COUNT = 1;
  const FINISHED_AT = Temporal.Instant.fromEpochMilliseconds(0).add({ hours: 1 }).toString();
  const ADVENTURE_EXP = 1200;
  const CARD_GAME_EXP = 1250;
  const REWARDED_GAME_IDS = [1021, 1103];
  const CHARACTER_ID = 6;
  const CHARACTER_COPY_COUNT = 2;
  const CHARACTER_LEVEL = 5;
  const COMPANIONSHIP_EXP = 300;
  const RECIPE_ID = 22_007;
  const CRAFTED_COUNT = 4;
  // A forge recipe a diagram opens: the first weapon row in the forge table that a diagram names
  const FORGE_RECIPE_ID = 13_011;
  // A dish learned and brought to proficiency three, and a processing with two units queued from its first start
  const COOKING_RECIPE_ID = 2;
  const COOKING_PROFICIENCY = 3;
  const PROCESSING_RECIPE_ID = 4;
  const PROCESSING_STARTED_AT = Temporal.Instant.fromEpochMilliseconds(0).toString();
  const COOKING_SAVE: GenshinSave["cooking"] = {
    learnedRecipeIds: [COOKING_RECIPE_ID],
    processingJobs: { [PROCESSING_RECIPE_ID]: { count: 2, startedAt: PROCESSING_STARTED_AT } },
    proficiencies: { [COOKING_RECIPE_ID]: COOKING_PROFICIENCY },
  };
  const REPUTATION = { exp: 150, level: 2 };
  // The Frostbearing Tree offered to: the count held of each item toward its next level, by the item's id, and the
  // Level it has reached
  const FROSTBEARING_TREE_PROGRESS = { heldCounts: { 1001: 3 }, level: 2 };
  // A region's statues offered to: the Oculi held toward its next level and the level it has reached, and one Oculus
  // Found in it
  const STATUE_REGION_ID = RegionId.Mondstadt;
  const STATUE_REGION_PROGRESS = { claimedLevel: 0, heldCount: 1, level: 2 };
  const FOUND_OCULUS_ID = "2";
  // A Seelie settled in its court and a puzzle solved, each by its id
  const SETTLED_SEELIE_ID = "a";
  const SOLVED_PUZZLE_ID = "b";
  // A furnishing placed in the realm: its item, the area of its scene it stands in and where, and the turn it faces
  const PLACEMENT = { areaId: 1, furnishingItemId: 3, position: { x: 1, y: 0, z: 2 }, rotation: 0.5, sceneId: 2001 };
  // The realm's progress and a seed in its garden, each instant as the save holds it, at a made-up moment after the
  // Epoch
  const REALM_AT = Temporal.Instant.fromEpochMilliseconds(0).add({ hours: 2 }).toString();
  const HOME_PROGRESS_SAVE = {
    claimedRewardIds: [6],
    companionIds: [7],
    learnedBlueprintIds: [8],
    madeBlueprintIds: [8],
    orders: [{ blueprintId: 8, startedAt: REALM_AT }],
    realmBounty: 9,
    realmBountyAccruedAt: REALM_AT,
    realmCurrency: 10,
    realmCurrencyAccruedAt: REALM_AT,
    trustExp: 11,
  };
  const PLANTING_SAVE = { plantedAt: REALM_AT, plotId: 4, seedItemId: 5 };
  // A weapon forged from a recipe and one drawn from a wish, each in the bag as an entry of its own
  const EQUIPPED_GADGET_ID = 1001;
  const FORGED_WEAPON_ID = 13_401;
  const FORGED_NAME_TEXT_ID = "1";
  const WISHED_WEAPON_ID = 11_101;
  const WISHED_NAME_TEXT_ID = "2";
  const NAMES = { [FORGED_NAME_TEXT_ID]: "a", [WISHED_NAME_TEXT_ID]: "b" };
  const WEAPON_DATA_MAP = new Map<number, WeaponData>([
    [
      FORGED_WEAPON_ID,
      {
        ascensionPhases: [],
        baseExp: 0,
        descriptionTextHash: "",
        destroyReturnMaterial: 0,
        destroyReturnMaterialCount: 0,
        destroyRule: DestroyRule.None,
        growAttributes: [],
        id: FORGED_WEAPON_ID,
        nameTextId: FORGED_NAME_TEXT_ID,
        passiveNameTextId: "",
        passiveRankAttributeLines: [],
        passiveRankDescriptionTextIds: [],
        passiveRankParams: [],
        rarity: 4,
        refinementCosts: [],
        refinementMaterialId: 0,
        weaponType: WeaponType.Claymore,
      },
    ],
    [
      WISHED_WEAPON_ID,
      {
        ascensionPhases: [],
        baseExp: 0,
        descriptionTextHash: "",
        destroyReturnMaterial: 0,
        destroyReturnMaterialCount: 0,
        destroyRule: DestroyRule.None,
        growAttributes: [],
        id: WISHED_WEAPON_ID,
        nameTextId: WISHED_NAME_TEXT_ID,
        passiveNameTextId: "",
        passiveRankAttributeLines: [],
        passiveRankDescriptionTextIds: [],
        passiveRankParams: [],
        rarity: 3,
        refinementCosts: [],
        refinementMaterialId: 0,
        weaponType: WeaponType.Sword,
      },
    ],
  ]);
  const WISH_COUNT = 3;
  const LANDMARK_ID = "1";
  const CHEST_ID = "a";
  const QUEST_ID = "3";
  const ARTIFACT: Artifact = {
    experience: 120,
    isLocked: true,
    itemId: 101,
    level: 4,
    mainAffix: Attribute.Health,
    minorAffixes: [{ attribute: Attribute.Defense, value: 10 }],
    rarity: 4,
    setId: 1,
    slot: ArtifactSlot.FlowerOfLife,
  };
  const TALENT_LEVELS: TalentLevels = {
    [CombatTalent.ElementalBurst]: 2,
    [CombatTalent.ElementalSkill]: 3,
    [CombatTalent.NormalAttack]: 4,
  };
  const WEAPON: Weapon = { ascension: 1, experience: 300, id: 1, level: 20, refinement: 2 };
  // A character a wish granted at level five with two copies, wearing an artifact and wielding a weapon
  const HELD_CHARACTER_SAVE: CharacterSave = {
    artifacts: [ARTIFACT],
    ascension: 1,
    constellationCount: 0,
    copyCount: CHARACTER_COPY_COUNT,
    id: CHARACTER_ID,
    level: CHARACTER_LEVEL,
    stellaFortunaCount: 0,
    talentLevels: TALENT_LEVELS,
    weapon: WEAPON,
  };
  // The same character as the world holds it, its Companionship EXP none while the save holds none
  const HELD_CHARACTER: Character = {
    artifacts: [ARTIFACT],
    ascension: 1,
    constellationCount: 0,
    friendshipExp: 0,
    id: CHARACTER_ID,
    level: CHARACTER_LEVEL,
    stellaFortunaCount: 0,
    talentLevels: TALENT_LEVELS,
    weapon: WEAPON,
  };
  // A rostered character keeps its Companionship EXP's key in the save, at none while it has earned none
  const HELD_SAVE: GenshinSave = {
    ...EMPTY_GENSHIN_SAVE,
    characters: [HELD_CHARACTER_SAVE],
    companionshipExp: { [CHARACTER_ID]: 0 },
  };
  // The party of a player with a second team deployed, its second member on the field and the first held character down
  const PARTY_SAVE: PartySave = {
    activeIndex: 1,
    deployedTeamIndex: 1,
    downCharacterIds: [CHARACTER_ID],
    teams: [
      { characterIds: [CHARACTER_ID], name: "" },
      { characterIds: [CHARACTER_ID, 7], name: "a" },
      { characterIds: [], name: "" },
      { characterIds: [], name: "" },
    ],
  };
  const POPULATED_SAVE: GenshinSave = {
    ...EMPTY_GENSHIN_SAVE,
    achievements: { [ACHIEVEMENT_ID]: { count: 1, finishedAt: FINISHED_AT } },
    adventureExp: ADVENTURE_EXP,
    cardGameExp: CARD_GAME_EXP,
    cardGameRewardedGameIds: REWARDED_GAME_IDS,
    characters: [HELD_CHARACTER_SAVE],
    companionshipExp: { [CHARACTER_ID]: COMPANIONSHIP_EXP },
    cooking: COOKING_SAVE,
    crafting: { craftedCounts: { [RECIPE_ID]: CRAFTED_COUNT }, learnedRecipeIds: [RECIPE_ID] },
    homePlacements: [PLACEMENT],
    homePlantings: [PLANTING_SAVE],
    homeProgress: HOME_PROGRESS_SAVE,
    inventory: {
      equippedGadgetItemId: EQUIPPED_GADGET_ID,
      items: [
        {
          ascension: 0,
          experience: 0,
          id: 0,
          itemId: FORGED_WEAPON_ID,
          kind: InventoryItemKind.Weapon,
          level: 1,
          quantity: 1,
          refinement: 1,
        },
        {
          ascension: 0,
          experience: 0,
          id: 1,
          itemId: WISHED_WEAPON_ID,
          kind: InventoryItemKind.Weapon,
          level: 1,
          quantity: 1,
          refinement: 1,
        },
      ],
      nextId: 2,
      quickSwapItemIds: [],
    },
    mapPins: [{ kind: MapPinKind.Star, name: "", x: 0, z: 0 }],
    offerings: { frostbearingTree: FROSTBEARING_TREE_PROGRESS },
    openedChests: [CHEST_ID],
    party: PARTY_SAVE,
    puzzles: { settledSeelieIds: [SETTLED_SEELIE_ID], solvedPuzzleIds: [SOLVED_PUZZLE_ID] },
    quests: { [QUEST_ID]: { objectiveCounts: [1], stepIndex: 1 } },
    reputation: REPUTATION,
    statues: { foundOculusIds: [FOUND_OCULUS_ID], regions: { [STATUE_REGION_ID]: STATUE_REGION_PROGRESS } },
    unlockedLandmarks: [LANDMARK_ID],
    wishPity: {
      ...EMPTY_GENSHIN_SAVE.wishPity,
      [BannerKind.Standard]: { ...EMPTY_GENSHIN_SAVE.wishPity[BannerKind.Standard], wishCount: WISH_COUNT },
    },
  };

  // A save as the player comes back to the realm: written, then read again
  const visit = async (save: GenshinSave) =>
    readGenshinSave(
      await roundTripGenshinSave(readGenshinSave(save, NAMES, WEAPON_DATA_MAP, new Map(), new Map())),
      NAMES,
      WEAPON_DATA_MAP,
      new Map(),
      new Map(),
    );

  test("reads a save back to the same save once written", async () => {
    expect.hasAssertions();
    await expect(
      roundTripGenshinSave(readGenshinSave(EMPTY_GENSHIN_SAVE, NAMES, WEAPON_DATA_MAP, new Map(), new Map())),
    ).resolves.toStrictEqual(withPrologueQuest(EMPTY_GENSHIN_SAVE));
  });

  test("a claimed rank reward stays claimed after a reload", async () => {
    expect.hasAssertions();

    const save = { ...EMPTY_GENSHIN_SAVE, adventureRankRewardsClaimed: [2, 3] };

    await expect(
      roundTripGenshinSave(readGenshinSave(save, NAMES, WEAPON_DATA_MAP, new Map(), new Map())),
    ).resolves.toStrictEqual(withPrologueQuest(save));
  });

  // The Traveler's birthday and the mails held come back as they were saved
  test("a traveler birthday and the mails held survive a reload", async () => {
    expect.hasAssertions();

    const save = {
      ...EMPTY_GENSHIN_SAVE,
      mails: [{ deliveredAt: new Date(0).toISOString(), id: 35, isClaimed: false, isPinned: false, isRead: false }],
      lastBirthdayMailYear: Temporal.Instant.fromEpochMilliseconds(0).toZonedDateTimeISO("UTC").year,
      travelerBirthday: { day: 13, month: 10 },
    };

    await expect(
      roundTripGenshinSave(readGenshinSave(save, NAMES, WEAPON_DATA_MAP, new Map(), new Map())),
    ).resolves.toStrictEqual(withPrologueQuest(save));
  });

  test("the tips shown and the tips waiting return after a visit", async () => {
    expect.hasAssertions();

    const saved = await visit({ ...EMPTY_GENSHIN_SAVE, tips: { queued: [1002], shown: [1001] } });

    expect(saved.shownTipIds).toStrictEqual(new Set([1001]));
    expect(saved.queuedTipIds).toStrictEqual([1002]);
  });

  test("the deployed team and member on field return after a visit", async () => {
    expect.hasAssertions();

    const { party } = await visit({ ...EMPTY_GENSHIN_SAVE, party: PARTY_SAVE });

    expect({ activeIndex: party.activeIndex, deployedTeamIndex: party.deployedTeamIndex }).toStrictEqual({
      activeIndex: 1,
      deployedTeamIndex: 1,
    });
  });

  test("a save's cooking reads back as the progress and queues it holds", () => {
    expect.hasAssertions();

    const { cookingProgress, processingJobs } = readGenshinSave(
      { ...EMPTY_GENSHIN_SAVE, cooking: COOKING_SAVE },
      NAMES,
      WEAPON_DATA_MAP,
      new Map(),
      new Map(),
    );

    expect(cookingProgress).toStrictEqual({
      learnedRecipeIds: [COOKING_RECIPE_ID],
      proficiencies: { [COOKING_RECIPE_ID]: COOKING_PROFICIENCY },
    });
    expect(processingJobs).toStrictEqual({
      [PROCESSING_RECIPE_ID]: { count: 2, startedAt: Temporal.Instant.from(PROCESSING_STARTED_AT) },
    });
  });

  test("a new player starts with no region started and no Oculus found", () => {
    expect.hasAssertions();

    const { foundOculusIds, regionStatueProgressMap } = readGenshinSave(
      EMPTY_GENSHIN_SAVE,
      NAMES,
      WEAPON_DATA_MAP,
      new Map(),
      new Map(),
    );

    expect(regionStatueProgressMap).toStrictEqual(new Map());
    expect(foundOculusIds).toStrictEqual(new Set());
  });

  test("a load restores what the save holds", async () => {
    expect.hasAssertions();
    await expect(
      roundTripGenshinSave(readGenshinSave(POPULATED_SAVE, NAMES, WEAPON_DATA_MAP, new Map(), new Map())),
    ).resolves.toStrictEqual(withPrologueQuest(POPULATED_SAVE));
  });

  test("a boss's defeat, its Trounce Blossom and the last teleports survive a reload", async () => {
    expect.hasAssertions();

    const bossSave: GenshinSave = {
      ...EMPTY_GENSHIN_SAVE,
      bossDefeats: { a: Temporal.Instant.fromEpochMilliseconds(0).add({ hours: 4 }).toString() },
      lastTeleportAts: { "1": Temporal.Instant.fromEpochMilliseconds(0).add({ hours: 5 }).toString() },
      trounceBlossoms: {
        a: {
          claimedAts: [Temporal.Instant.fromEpochMilliseconds(0).add({ hours: 6 }).toString()],
          kind: BlossomKind.NormalBoss,
          place: { x: 1, z: 2 },
          uniqueDropId: 3,
        },
      },
    };

    await expect(
      roundTripGenshinSave(readGenshinSave(bossSave, NAMES, WEAPON_DATA_MAP, new Map(), new Map())),
    ).resolves.toStrictEqual(withPrologueQuest(bossSave));
  });

  test("the fish caught from a stock that are not yet back survive a reload", async () => {
    expect.hasAssertions();

    const fishingSave: GenshinSave = {
      ...EMPTY_GENSHIN_SAVE,
      fishingCatchAts: {
        [getFishingStockKey(1, FishingStockType.Night)]: [
          Temporal.Instant.fromEpochMilliseconds(0).add({ hours: 5 }).toString(),
        ],
      },
    };

    await expect(
      roundTripGenshinSave(readGenshinSave(fishingSave, NAMES, WEAPON_DATA_MAP, new Map(), new Map())),
    ).resolves.toStrictEqual(withPrologueQuest(fishingSave));
  });

  test("time away counts toward the expedition from its original departure", async () => {
    expect.hasAssertions();

    const leftAt = Temporal.Instant.fromEpochMilliseconds(0);
    const trip = { characterId: CHARACTER_ID, hours: 4, leftAt: leftAt.toString(), placeId: 102 };
    const { expeditions } = await visit({ ...EMPTY_GENSHIN_SAVE, expeditions: [trip] });
    const [restored] = expeditions;

    expect(expeditions).toStrictEqual([{ ...trip, leftAt }]);
    expect(restored && checkIsExpeditionReturned(restored, leftAt.add({ hours: trip.hours }))).toBe(true);
  });

  test("a learned forge recipe survives a reload", async () => {
    expect.hasAssertions();
    expect(
      (await visit({ ...EMPTY_GENSHIN_SAVE, forging: { learnedRecipeIds: [FORGE_RECIPE_ID] } })).forging
        ?.learnedRecipeIds,
    ).toStrictEqual([FORGE_RECIPE_ID]);
    expect((await visit(EMPTY_GENSHIN_SAVE)).forging).toBeUndefined();
  });

  test("orders without a daily charge keep their own slots and timing across visits", async () => {
    expect.hasAssertions();

    const start = Temporal.Instant.fromEpochMilliseconds(0);
    const forging = {
      learnedRecipeIds: [],
      orders: [
        { count: 1, queueId: 3, recipeId: FORGE_RECIPE_ID, startedAt: start.toString(), unitSeconds: 6 },
        {
          count: 1,
          queueId: 1,
          recipeId: FORGE_RECIPE_ID,
          startedAt: start.add({ seconds: 2 }).toString(),
          unitSeconds: 5,
        },
      ],
    };

    expect((await visit({ ...EMPTY_GENSHIN_SAVE, forging })).forging).toStrictEqual(forging);
  });

  // The day's four as the player was dealt them after the daily reset, the first of them already claimed
  test("the day's four survive a reload before the daily reset", async () => {
    expect.hasAssertions();

    const save: GenshinSave = {
      ...EMPTY_GENSHIN_SAVE,
      commissionDay: {
        claimedCommissionIds: [1],
        dealtAt: Temporal.Instant.fromEpochMilliseconds(0).add({ hours: 5 }).toString(),
        dealtCommissions: Array.from({ length: COMMISSIONS_PER_DAY }, (_value, index) => ({
          commissionId: index + 1,
          count: 0,
          dealtRank: COMMISSION_UNLOCK_RANK,
        })),
        isBonusClaimed: false,
      },
    };

    await expect(
      roundTripGenshinSave(readGenshinSave(save, NAMES, WEAPON_DATA_MAP, new Map(), new Map())),
    ).resolves.toStrictEqual(withPrologueQuest(save));
  });

  test("opened entries and counts survive a reload", async () => {
    expect.hasAssertions();

    const save: GenshinSave = {
      ...EMPTY_GENSHIN_SAVE,
      archive: {
        kills: { [ARCHIVE_ENTRY_ID]: ARCHIVE_KILL_COUNT },
        progress: { ...EMPTY_GENSHIN_SAVE.archive.progress, [ArchiveSection.LivingBeings]: [ARCHIVE_ENTRY_ID] },
      },
    };

    await expect(
      roundTripGenshinSave(readGenshinSave(save, NAMES, WEAPON_DATA_MAP, new Map(), new Map())),
    ).resolves.toStrictEqual(withPrologueQuest(save));
  });

  test("a held currency survives a reload", async () => {
    expect.hasAssertions();

    const save: GenshinSave = {
      ...EMPTY_GENSHIN_SAVE,
      wallet: { ...EMPTY_GENSHIN_SAVE.wallet, currencies: { ...EMPTY_CURRENCIES, [Currency.Mora]: 1 } },
    };

    await expect(
      roundTripGenshinSave(readGenshinSave(save, NAMES, WEAPON_DATA_MAP, new Map(), new Map())),
    ).resolves.toStrictEqual(withPrologueQuest(save));
  });

  test("a held character survives a reload", async () => {
    expect.hasAssertions();

    const { characterCopyCountMap, characters } = readGenshinSave(
      HELD_SAVE,
      NAMES,
      WEAPON_DATA_MAP,
      new Map(),
      new Map(),
    );

    expect(characters).toStrictEqual([HELD_CHARACTER]);
    expect(characterCopyCountMap).toStrictEqual(new Map([[CHARACTER_ID, CHARACTER_COPY_COUNT]]));
    await expect(
      roundTripGenshinSave(readGenshinSave(HELD_SAVE, NAMES, WEAPON_DATA_MAP, new Map(), new Map())),
    ).resolves.toStrictEqual(withPrologueQuest(HELD_SAVE));
  });

  test("companionship EXP is restored on the character it was earned by", () => {
    expect.hasAssertions();

    const { characters } = readGenshinSave(
      { ...HELD_SAVE, companionshipExp: { [CHARACTER_ID]: COMPANIONSHIP_EXP } },
      NAMES,
      WEAPON_DATA_MAP,
      new Map(),
      new Map(),
    );

    expect(characters).toStrictEqual([{ ...HELD_CHARACTER, friendshipExp: COMPANIONSHIP_EXP }]);
  });

  test("a character missing from the roster keeps its saved Companionship EXP", async () => {
    expect.hasAssertions();

    const save = { ...EMPTY_GENSHIN_SAVE, companionshipExp: { [CHARACTER_ID]: COMPANIONSHIP_EXP } };

    await expect(
      roundTripGenshinSave(readGenshinSave(save, NAMES, WEAPON_DATA_MAP, new Map(), new Map())),
    ).resolves.toStrictEqual(withPrologueQuest(save));
  });

  test("reads a bag's forged and wished weapons back as weapons, each named and rarity from its own data", () => {
    expect.hasAssertions();
    expect(readGenshinSave(POPULATED_SAVE, NAMES, WEAPON_DATA_MAP, new Map(), new Map()).inventory).toStrictEqual({
      equippedGadgetItemId: EQUIPPED_GADGET_ID,
      items: [
        {
          ascension: 0,
          definition: {
            category: ItemCategory.Weapon,
            destroyReturnMaterial: 0,
            destroyReturnMaterialCount: 0,
            destroyRule: DestroyRule.None,
            id: FORGED_WEAPON_ID,
            name: NAMES[FORGED_NAME_TEXT_ID],
            rank: 0,
            rarity: 4,
            stackLimit: 1,
          },
          experience: 0,
          id: 0,
          level: 1,
          quantity: 1,
          refinement: 1,
        },
        {
          ascension: 0,
          definition: {
            category: ItemCategory.Weapon,
            destroyReturnMaterial: 0,
            destroyReturnMaterialCount: 0,
            destroyRule: DestroyRule.None,
            id: WISHED_WEAPON_ID,
            name: NAMES[WISHED_NAME_TEXT_ID],
            rank: 0,
            rarity: 3,
            stackLimit: 1,
          },
          experience: 0,
          id: 1,
          level: 1,
          quantity: 1,
          refinement: 1,
        },
      ],
      nextId: 2,
      quickSwapItemIds: [],
    });
  });

  test("a limited good's purchase survives a reload", async () => {
    expect.hasAssertions();

    const save: GenshinSave = {
      ...EMPTY_GENSHIN_SAVE,
      shopPurchases: [{ count: 2, goodsId: 7, lastPurchasedAt: Temporal.Instant.fromEpochMilliseconds(0).toString() }],
    };

    await expect(
      roundTripGenshinSave(readGenshinSave(save, NAMES, WEAPON_DATA_MAP, new Map(), new Map())),
    ).resolves.toStrictEqual(withPrologueQuest(save));
  });

  test("a bounty taken and the week's bounty and request claims survive a reload", async () => {
    expect.hasAssertions();

    const save: GenshinSave = {
      ...EMPTY_GENSHIN_SAVE,
      reputationBountyClaimedAts: [Temporal.Instant.fromEpochMilliseconds(0).add({ hours: 5 }).toString()],
      reputationBountyHunt: {
        bountyId: 1,
        isTargetDefeated: true,
        regionId: 101,
        spawn: [1, 2, 3],
        targetEnemyKindId: 20_101,
      },
      reputationRequestClaimedAts: [Temporal.Instant.fromEpochMilliseconds(0).add({ hours: 6 }).toString()],
    };

    await expect(
      roundTripGenshinSave(readGenshinSave(save, NAMES, WEAPON_DATA_MAP, new Map(), new Map())),
    ).resolves.toStrictEqual(withPrologueQuest(save));
  });
});

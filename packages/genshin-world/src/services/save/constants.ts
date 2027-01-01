import type { InventorySave } from "#src/models/inventory/InventorySave";
import type { PartySave } from "#src/models/party/PartySave";
import type { ReputationProgress } from "#src/models/reputation/ReputationProgress";
import type { GenshinSave } from "#src/models/save/GenshinSave";

import achievementCount from "#src/data/achievements/achievementCount.json";
import { ArchiveSection } from "#src/models/archive/ArchiveSection";
import { ArtifactSlot } from "#src/models/artifact/ArtifactSlot";
import { Attribute } from "#src/models/character/Attribute";
import { CombatTalent } from "#src/models/character/CombatTalent";
import { Currencies } from "#src/models/inventory/Currency";
import { InventoryItemKind } from "#src/models/inventory/InventoryItemKind";
import { MapPinKinds } from "#src/models/map/MapPinKind";
import { BlossomKind } from "#src/models/originalResin/BlossomKind";
import { RegionIds } from "#src/models/shared/RegionId";
import { MAX_ADVENTURE_RANK } from "#src/services/adventureRank/constants";
import { MAX_MINOR_AFFIX_COUNT } from "#src/services/artifact/constants";
import { COMMISSIONS_PER_DAY, MAX_ENCOUNTER_HALF_POINTS } from "#src/services/commission/constants";
import { QUICK_SWAP_GADGET_LIMIT } from "#src/services/gadget/constants";
import {
  MAX_HOME_PLACEMENT_COUNT,
  MAX_STORED_HOME_BLUEPRINT_COUNT,
  MAX_STORED_HOME_COMPANION_COUNT,
  MAX_STORED_HOME_ORDER_COUNT,
  MAX_STORED_HOME_REWARD_CLAIM_COUNT,
} from "#src/services/home/constants";
import { EMPTY_CURRENCIES, MAX_ITEM_QUANTITY } from "#src/services/inventory/constants";
import { INVESTIGATION_DAILY_CAP } from "#src/services/investigation/constants";
import { MAX_STORED_MAIL_COUNT } from "#src/services/mail/constants";
import {
  DEFAULT_PARTY_TEAM_COUNT,
  PARTY_TEAM_MAX_COUNT,
  PARTY_TEAM_SIZE,
  STARTING_TEAM_CHARACTER_IDS,
} from "#src/services/party/constants";
import { REPUTATION_WEEKLY_CLAIM_LIMIT } from "#src/services/reputation/constants";
import { toArchiveProgressSave } from "#src/services/save/toArchiveProgressSave";
import { MAX_WEAPON_REFINEMENT } from "#src/services/weapon/constants";
import { CONSTELLATION_COUNT } from "#src/services/wish/constants";
import { InitialBannerKindWishPityMap } from "#src/services/wish/InitialBannerKindWishPityMap";
import { BannerKind } from "genshin-interface/save";

// A save's ids are the game's own, short and fixed, so one bound serves every id a slice holds
export const MAX_SAVE_ID_LENGTH = 64;
// The longest name a save holds for the Traveler. The game's own limit on the name is unread, so this only bounds a
// Crafted save
export const MAX_TRAVELER_NAME_LENGTH = 32;
// The longest name a save holds for a party team, bounded as the Traveler's name is: the game's own limit on a team's
// Name is unread, so this only bounds a crafted save
export const MAX_PARTY_TEAM_NAME_LENGTH = 32;
// The most of each list a save may hold: a landmark or quest is unique, and a player holds fewer characters
// Than the bound
export const MAX_UNLOCKED_LANDMARK_COUNT = 1024;
// The most pins the game lets a player place on the map
export const MAX_MAP_PIN_COUNT = 350;
// How far from the world's origin a pin may stand either way, in metres, past every region's furthest shore
export const MAX_MAP_PIN_COORDINATE = 99_999;
// Provisional: the game refuses a name it calls too long and says nowhere how long that is
export const MAX_MAP_PIN_NAME_LENGTH = 20;
// The chests a player opens once each, so the bound is every chest the world's regions hold at once with room to spare
export const MAX_OPENED_CHEST_COUNT = 4096;
// The one-time domains a player clears once each: only those enter the save, so the bound is every domain the game has
// With room to spare
export const MAX_CLEARED_DOMAIN_COUNT = 64;
// The Oculi a player finds once each, across every region the game has, so the bound is the whole map's with room to
// Spare
export const MAX_FOUND_OCULUS_COUNT = 4096;
// One clear per camp. The region suite checks this capacity against all regions together.
export const MAX_CLEARED_CAMP_COUNT = 8192;
// The mined outcrops a save holds, each once by its place: a mining prunes the ones whose respawn has come, so the save
// Holds only the ones mined since the last reset
export const MAX_MINED_OUTCROP_COUNT = 256;
// The Seelies a player settles in their courts once each, so the bound is the map's 547 Seelie marks on the ground in
// The mapped regions, counted from the official map's point list the puzzles build places
export const MAX_SETTLED_SEELIE_COUNT = 547;
// The puzzles a player solves once each, so the bound is the map's 632 Time Trial Challenge marks and 200 Elemental
// Monument marks on the ground in the mapped regions, counted from the same point list on the same day
export const MAX_SOLVED_PUZZLE_COUNT = 832;
// The goods a player holds a purchase of, one entry each, bounded by the shop goods that hold a buy limit: 5134 of the
// Game's shop goods table, a good with no limit keeping no entry
export const MAX_SHOP_PURCHASE_COUNT = 5134;
// The Moon Spire periods a save keeps progress for, one cycle each beside the Corridor's, and the chambers of the
// Longest cycle: the Corridor's eight floors of three
export const MAX_ABYSS_CYCLE_COUNT = 256;
export const MAX_ABYSS_CHAMBER_COUNT = 24;
// The character trials' stages: the dump holds 120 of them, and the cap leaves headroom over that
export const MAX_CHARACTER_TRIAL_STAGE_COUNT = 256;
// The offerings a player holds progress in, one entry each, bounded by the game's offerings with room to spare
const MAX_OFFERING_COUNT = 32;
// The kinds of item an offering holds at once, one entry each, bounded by the widest level's two kinds with room to
// Spare
export const MAX_OFFERING_ITEM_KIND_COUNT = 8;
// The entries a section of the Archive holds open, one each, bounded by the codex's largest section with room to spare
export const MAX_ARCHIVE_ENTRY_COUNT = 4096;
// The Living Beings the Archive counts defeats of, one entry each, bounded by the codex's rows with room to spare
export const MAX_ARCHIVE_KILL_COUNT = 4096;
export const MAX_SHOWN_TIP_COUNT = 4096;
// One respawn per member of a camp without a boss. All regional members give a conservative upper bound.
export const MAX_ENEMY_RESPAWN_COUNT = 8192;
// Two initial expeditions plus three rank unlocks. The longest trip takes twenty hours.
export const MAX_EXPEDITION_COUNT = 5;
export const MAX_EXPEDITION_HOURS = 20;
// The bosses a player defeats and has not seen come back, one entry each, bounded by the bosses the mapped regions hold
// With room to spare
export const MAX_BOSS_DEFEAT_COUNT = 512;
// The areas a teleport has landed in, one entry each, bounded by the catalogue's seventy areas and the landing outside
// Every one of them, with room to spare
export const MAX_TELEPORT_AREA_COUNT = 128;
// The stocks a fishing catch is held under, one entry each by the stock's key, bounded by the 195 stocks the mapped
// Regions' pools hold in the dump's pool and stock tables, with room to spare
export const MAX_FISHING_STOCK_COUNT = 256;
// The fish a stock holds not yet back, one entry each, bounded by the largest pool's fish count in the mapped regions,
// Which is five, with room to spare
export const MAX_FISHING_CATCH_COUNT = 8;
// The Trounce Blossoms the bosses leave, one each, bounded the same way as the defeats
export const MAX_TROUNCE_BLOSSOM_COUNT = 512;
// The newest claims a Trounce Blossom keeps in a save: a weekly boss's blossom takes one claim a week, so these reach
// Back over a year
export const MAX_BLOSSOM_CLAIM_COUNT = 64;
export const MAX_QUEST_COUNT = 512;
export const MAX_OBJECTIVE_COUNT = 16;
export const MAX_CHARACTER_COUNT = 512;
// The draws the wish history keeps, the newest of those within its window and never more than this, so a year of draws
// Is bounded
export const MAX_WISH_HISTORY_COUNT = 10_000;
// The games the card game names with a reward, which the save holds once each: the 535 the week rows name and the 407
// The dump rewards a victory of, none the same
export const GCG_REWARDABLE_GAME_COUNT = 942;
// The bench's recipes are the craft and conversion rows of the combine table, each named by its id once in the learned
// List and once in the counts. The cap holds every row the bench holds with some room to spare, so a save that has
// Crafted or converted each one is never refused
export const MAX_CRAFTING_RECIPE_COUNT = 576;
// The cook table's rows, dishes and processings alike, each named by its id once in the learned list and once in each
// Of the proficiency and queue maps, so the cooking slice is bounded by the table's rows
export const MAX_COOKING_RECIPE_COUNT = 512;
// The blacksmith's recipes are the rows of the forge table, each named by its id once in the learned list, so the cap
// Is the table's rows with room to spare: the dump holds 56 of them, and 64 is the next power of two above them
export const MAX_FORGE_RECIPE_COUNT = 64;
// The forge has four slots. Its largest order is forty units of enhancement ore.
export const MAX_FORGE_QUEUE_COUNT = 4;
export const MAX_FORGE_ORDER_UNITS = 40;
// The game's achievement table keeps this many achievements, counted by `genshin:assets achievements` into the
// World's data
export const MAX_ACHIEVEMENT_COUNT: number = achievementCount.count;
// The most entries the bag holds: the app's own storage ceiling, which the save schema bounds its items by, so a
// Crafted save cannot grow the blob without limit. The game's counts are its kinds of item and its rooms (the stats
// Dataset's `itemRooms`, which the bag counts its tabs against), 9,600 together, and the ceiling sits above them, so
// Every bag the game allows is stored
export const MAX_STORED_INVENTORY_ITEM_COUNT = 10000;
// The longest instant a save holds: Temporal's own string at its nanosecond, Z-suffixed, which the schemas bound to
// This length
const MAX_SAVE_INSTANT = "9999-12-31T23:59:59.999999999Z";
export const MAX_SAVE_INSTANT_LENGTH: number = MAX_SAVE_INSTANT.length;
// The longest number and id a save holds: the largest safe integer every integer's schema admits, and an id at
// Its bound
const MAX_SAVE_NUMBER = Number.MAX_SAFE_INTEGER;
const MAX_SAVE_ID = "x".repeat(MAX_SAVE_ID_LENGTH);
// The serialized length of a record's entry at its longest, its key at the id bound, with the comma that follows it
const getRecordEntryLength = (value: unknown): number => JSON.stringify({ [MAX_SAVE_ID]: value }).length - 1;
// The serialized length of a list's entry at its longest, with the comma that follows it
const getListEntryLength = (value: unknown): number => JSON.stringify(value).length + 1;
// The longest member of a string-valued enum, so an entry holding any member is counted at the longest it can be
const getLongestMember = (members: readonly string[]): string =>
  members.reduce((longest, member) => (member.length > longest.length ? member : longest));
const LONGEST_ATTRIBUTE = getLongestMember(Object.values(Attribute));
const LONGEST_ARTIFACT_SLOT = getLongestMember(Object.values(ArtifactSlot));
const LONGEST_BANNER_KIND = getLongestMember(Object.values(BannerKind));
// An artifact at its longest: every number at its largest, every enum at its longest member, and each minor affix's
// Value at the longest a finite number is written
const LONGEST_ARTIFACT = {
  experience: MAX_SAVE_NUMBER,
  isLocked: true,
  itemId: MAX_SAVE_NUMBER,
  level: MAX_SAVE_NUMBER,
  mainAffix: LONGEST_ATTRIBUTE,
  minorAffixes: Array.from({ length: MAX_MINOR_AFFIX_COUNT }, () => ({
    attribute: LONGEST_ATTRIBUTE,
    value: -Number.MAX_VALUE,
  })),
  rarity: MAX_SAVE_NUMBER,
  setId: MAX_SAVE_NUMBER,
  slot: LONGEST_ARTIFACT_SLOT,
};
// A character at its longest: every number at its largest, every enum at its longest member, an attribute's value at
// The longest a finite number is written, and every list at its cap
const LONGEST_CHARACTER_SAVE = {
  artifacts: Array.from({ length: Object.values(ArtifactSlot).length }, () => LONGEST_ARTIFACT),
  ascension: MAX_SAVE_NUMBER,
  constellationCount: CONSTELLATION_COUNT,
  copyCount: MAX_SAVE_NUMBER,
  id: MAX_SAVE_NUMBER,
  level: MAX_SAVE_NUMBER,
  stellaFortunaCount: MAX_SAVE_NUMBER,
  talentLevels: Object.fromEntries(Object.values(CombatTalent).map((combatTalent) => [combatTalent, MAX_SAVE_NUMBER])),
  weapon: {
    ascension: MAX_SAVE_NUMBER,
    experience: MAX_SAVE_NUMBER,
    id: MAX_SAVE_NUMBER,
    level: MAX_SAVE_NUMBER,
    refinement: MAX_WEAPON_REFINEMENT,
  },
};
// A furnishing placed at its longest: its ids at the largest number, and each position and turn at the longest a
// Finite number is written
const LONGEST_HOME_PLACEMENT = {
  areaId: MAX_SAVE_NUMBER,
  furnishingItemId: MAX_SAVE_NUMBER,
  position: { x: -Number.MAX_VALUE, y: -Number.MAX_VALUE, z: -Number.MAX_VALUE },
  rotation: -Number.MAX_VALUE,
  sceneId: MAX_SAVE_NUMBER,
};
// A bag entry at its longest: an artifact's, which holds the artifact as rolled beside its id and item id, a weapon's,
// Which holds its state beside its level, or a stack's at its largest count, the longest of the three
const LONGEST_INVENTORY_ITEM_LENGTH = Math.max(
  getListEntryLength({
    artifact: LONGEST_ARTIFACT,
    id: MAX_SAVE_NUMBER,
    itemId: MAX_SAVE_NUMBER,
    kind: InventoryItemKind.Artifact,
    quantity: 1,
  }),
  getListEntryLength({
    id: MAX_SAVE_NUMBER,
    itemId: MAX_SAVE_NUMBER,
    kind: InventoryItemKind.Stack,
    quantity: MAX_ITEM_QUANTITY,
  }),
  getListEntryLength({
    ascension: MAX_SAVE_NUMBER,
    experience: MAX_SAVE_NUMBER,
    id: MAX_SAVE_NUMBER,
    itemId: MAX_SAVE_NUMBER,
    kind: InventoryItemKind.Weapon,
    level: MAX_SAVE_NUMBER,
    quantity: 1,
    refinement: MAX_WEAPON_REFINEMENT,
  }),
);
// The Abyss cycle at its longest: every chamber of the Corridor cleared at three stars, and each reward claimed at the
// Largest number
const LONGEST_ABYSS_CYCLE_SAVE = {
  chambers: Object.fromEntries(
    Array.from({ length: MAX_ABYSS_CHAMBER_COUNT }, (_value, index) => [
      String(index).padStart(MAX_SAVE_ID_LENGTH, "0"),
      { isCleared: true, stars: 3 },
    ]),
  ),
  claimedRewardIds: Array.from({ length: MAX_ABYSS_CHAMBER_COUNT }, () => MAX_SAVE_NUMBER),
};
// The save at its longest outside its collections: every number at its largest, every instant at its longest and every
// Collection empty, so the ceiling below adds only the entries of each collection
const SKELETON_GENSHIN_SAVE_LENGTH = JSON.stringify({
  achievements: {},
  adventureExp: MAX_SAVE_NUMBER,
  adventureRankRewardsClaimed: [],
  cardGameExp: MAX_SAVE_NUMBER,
  cardGameRewardedGameIds: [],
  characters: [],
  characterTrials: { claimedStageIds: [] },
  clearedCamps: [],
  clearedDomains: [],
  commissionDay: { claimedCommissionIds: [], dealtAt: MAX_SAVE_INSTANT, dealtCommissions: [], isBonusClaimed: false },
  companionshipExp: {},
  cooking: { learnedRecipeIds: [], processingJobs: {}, proficiencies: {} },
  crafting: { craftedCounts: {}, learnedRecipeIds: [] },
  encounterPoints: { earnedOn: MAX_SAVE_INSTANT, halfPoints: MAX_ENCOUNTER_HALF_POINTS },
  enemyRespawns: {},
  expeditions: [],
  forging: { dailyPoints: { day: "9999-12-31", points: MAX_SAVE_NUMBER }, learnedRecipeIds: [], orders: [] },
  homePlacements: [],
  homePlantings: [],
  homeProgress: {
    claimedRewardIds: [],
    companionIds: [],
    learnedBlueprintIds: [],
    madeBlueprintIds: [],
    orders: [],
    realmBounty: MAX_SAVE_NUMBER,
    realmBountyAccruedAt: MAX_SAVE_INSTANT,
    realmCurrency: MAX_SAVE_NUMBER,
    realmCurrencyAccruedAt: MAX_SAVE_INSTANT,
    trustExp: MAX_SAVE_NUMBER,
  },
  inventory: { equippedGadgetItemId: MAX_SAVE_NUMBER, items: [], nextId: MAX_SAVE_NUMBER, quickSwapItemIds: [] },
  investigationDay: { count: INVESTIGATION_DAILY_CAP, dayKey: MAX_SAVE_INSTANT },
  lastBirthdayMailYear: MAX_SAVE_NUMBER,
  longTermEncounterPoints: { halfPoints: Number.MAX_SAFE_INTEGER, majorVersion: Number.MAX_SAFE_INTEGER },
  mails: [],
  namecardItemId: 0,
  offerings: {},
  openedChests: [],
  party: { activeIndex: MAX_SAVE_NUMBER, deployedTeamIndex: MAX_SAVE_NUMBER, downCharacterIds: [], teams: [] },
  puzzles: { settledSeelieIds: [], solvedPuzzleIds: [] },
  quests: {},
  reputation: { exp: MAX_SAVE_NUMBER, level: MAX_SAVE_NUMBER },
  reputationBountyClaimedAts: Array.from({ length: REPUTATION_WEEKLY_CLAIM_LIMIT }, () => MAX_SAVE_INSTANT),
  reputationBountyHunt: {
    bountyId: MAX_SAVE_NUMBER,
    isTargetDefeated: true,
    regionId: MAX_SAVE_NUMBER,
    spawn: [-Number.MAX_VALUE, -Number.MAX_VALUE, -Number.MAX_VALUE],
    targetEnemyKindId: MAX_SAVE_NUMBER,
  },
  reputationRequestClaimedAts: Array.from({ length: REPUTATION_WEEKLY_CLAIM_LIMIT }, () => MAX_SAVE_INSTANT),
  shopPurchases: [],
  spiralAbyss: {},
  statues: { foundOculusIds: [], regions: {} },
  travelerBirthday: { day: MAX_SAVE_NUMBER, month: MAX_SAVE_NUMBER },
  travelerName: "x".repeat(MAX_TRAVELER_NAME_LENGTH),
  unlockedLandmarks: [],
  wallet: {
    currencies: Object.fromEntries(Currencies.map((currency) => [currency, MAX_SAVE_NUMBER])),
    originalResinChangedAt: MAX_SAVE_INSTANT,
    primogemResinRefillCount: MAX_SAVE_NUMBER,
    primogemResinRefillDay: "9999-12-31",
  },
  wishHistory: [],
  wishPity: Object.fromEntries(
    Object.values(BannerKind).map((bannerKind) => [
      bannerKind,
      {
        chartedWeaponId: MAX_SAVE_NUMBER,
        fatePoints: MAX_SAVE_NUMBER,
        fiveStarCount: MAX_SAVE_NUMBER,
        fourStarCount: MAX_SAVE_NUMBER,
        isFiveStarGuaranteed: false,
        isFourStarGuaranteed: false,
        lossCount: MAX_SAVE_NUMBER,
        wishCount: MAX_SAVE_NUMBER,
      },
    ]),
  ),
  worldLevelAdjustment: { changedAt: MAX_SAVE_INSTANT, isLowered: true },
}).length;
// The longest planting a save holds: its plot and seed at the largest number, and its instant at the longest
const LONGEST_HOME_PLANTING = { plantedAt: MAX_SAVE_INSTANT, plotId: MAX_SAVE_NUMBER, seedItemId: MAX_SAVE_NUMBER };
// The longest Trounce Blossom a save holds: a normal boss's, with its drop and its newest claims at their longest
const LONGEST_TROUNCE_BLOSSOM_SAVE = {
  claimedAts: Array.from({ length: MAX_BLOSSOM_CLAIM_COUNT }, () => MAX_SAVE_INSTANT),
  kind: BlossomKind.NormalBoss,
  place: { x: MAX_SAVE_NUMBER, z: MAX_SAVE_NUMBER },
  uniqueDropId: MAX_SAVE_NUMBER,
};
// The longest mail a save holds, its flags at their longer value of false
const LONGEST_MAIL_SAVE = {
  deliveredAt: MAX_SAVE_INSTANT,
  id: MAX_SAVE_NUMBER,
  isClaimed: false,
  isPinned: false,
  isRead: false,
};
// The serialized save's ceiling, so a crafted document cannot grow the blob without limit: the skeleton, then each
// Collection at its cap times its longest entry. Each id is counted at its bound's length, since the game's ids are
// Plain characters, so an id that escapes to a longer serialization is refused by the same ceiling
export const MAX_GENSHIN_SAVE_LENGTH: number =
  SKELETON_GENSHIN_SAVE_LENGTH +
  MAX_ACHIEVEMENT_COUNT * getRecordEntryLength({ count: MAX_SAVE_NUMBER, finishedAt: MAX_SAVE_INSTANT }) +
  MAX_CHARACTER_COUNT * getListEntryLength(LONGEST_CHARACTER_SAVE) +
  MAX_CHARACTER_COUNT * getRecordEntryLength(MAX_SAVE_NUMBER) +
  MAX_CHARACTER_TRIAL_STAGE_COUNT * getListEntryLength(MAX_SAVE_NUMBER) +
  GCG_REWARDABLE_GAME_COUNT * getListEntryLength(MAX_SAVE_NUMBER) +
  COMMISSIONS_PER_DAY * getListEntryLength(MAX_SAVE_NUMBER) +
  MAX_ADVENTURE_RANK * getListEntryLength(MAX_ADVENTURE_RANK) +
  COMMISSIONS_PER_DAY *
    getListEntryLength({ commissionId: MAX_SAVE_NUMBER, count: MAX_SAVE_NUMBER, dealtRank: MAX_SAVE_NUMBER }) +
  MAX_COOKING_RECIPE_COUNT *
    (getListEntryLength(MAX_SAVE_NUMBER) +
      getRecordEntryLength(MAX_SAVE_NUMBER) +
      getRecordEntryLength({ count: MAX_SAVE_NUMBER, startedAt: MAX_SAVE_INSTANT })) +
  MAX_CRAFTING_RECIPE_COUNT * (getRecordEntryLength(MAX_SAVE_NUMBER) + getListEntryLength(MAX_SAVE_NUMBER)) +
  MAX_FORGE_RECIPE_COUNT * getListEntryLength(MAX_SAVE_NUMBER) +
  MAX_FORGE_QUEUE_COUNT *
    getListEntryLength({
      count: MAX_FORGE_ORDER_UNITS,
      queueId: MAX_FORGE_QUEUE_COUNT,
      recipeId: MAX_SAVE_NUMBER,
      startedAt: MAX_SAVE_INSTANT,
      unitSeconds: MAX_SAVE_NUMBER,
    }) +
  MAX_SHOP_PURCHASE_COUNT *
    getListEntryLength({ count: MAX_SAVE_NUMBER, goodsId: MAX_SAVE_NUMBER, lastPurchasedAt: MAX_SAVE_INSTANT }) +
  MAX_ENEMY_RESPAWN_COUNT * getRecordEntryLength(MAX_SAVE_INSTANT) +
  MAX_EXPEDITION_COUNT *
    getListEntryLength({
      characterId: MAX_SAVE_NUMBER,
      hours: MAX_EXPEDITION_HOURS,
      leftAt: MAX_SAVE_INSTANT,
      placeId: MAX_SAVE_NUMBER,
    }) +
  MAX_BOSS_DEFEAT_COUNT * getRecordEntryLength(MAX_SAVE_INSTANT) +
  MAX_TROUNCE_BLOSSOM_COUNT * getRecordEntryLength(LONGEST_TROUNCE_BLOSSOM_SAVE) +
  MAX_TELEPORT_AREA_COUNT * getRecordEntryLength(MAX_SAVE_INSTANT) +
  MAX_FISHING_STOCK_COUNT *
    getRecordEntryLength(Array.from({ length: MAX_FISHING_CATCH_COUNT }, () => MAX_SAVE_INSTANT)) +
  MAX_HOME_PLACEMENT_COUNT * getListEntryLength(LONGEST_HOME_PLACEMENT) +
  MAX_HOME_PLACEMENT_COUNT * getListEntryLength(LONGEST_HOME_PLANTING) +
  MAX_STORED_HOME_COMPANION_COUNT * getListEntryLength(MAX_SAVE_NUMBER) +
  MAX_STORED_HOME_ORDER_COUNT * getListEntryLength({ blueprintId: MAX_SAVE_NUMBER, startedAt: MAX_SAVE_INSTANT }) +
  MAX_STORED_HOME_BLUEPRINT_COUNT * 2 * getListEntryLength(MAX_SAVE_NUMBER) +
  MAX_STORED_HOME_REWARD_CLAIM_COUNT * getListEntryLength(MAX_SAVE_NUMBER) +
  MAX_ABYSS_CYCLE_COUNT * getRecordEntryLength(LONGEST_ABYSS_CYCLE_SAVE) +
  MAX_STORED_MAIL_COUNT * getListEntryLength(LONGEST_MAIL_SAVE) +
  MAX_QUEST_COUNT *
    getRecordEntryLength({
      objectiveCounts: Array.from({ length: MAX_OBJECTIVE_COUNT }, () => MAX_SAVE_NUMBER),
      stepIndex: MAX_SAVE_NUMBER,
    }) +
  MAX_UNLOCKED_LANDMARK_COUNT * getListEntryLength(MAX_SAVE_ID) +
  MAX_MAP_PIN_COUNT *
    getListEntryLength({
      kind: getLongestMember(MapPinKinds),
      name: "x".repeat(MAX_MAP_PIN_NAME_LENGTH),
      x: -MAX_MAP_PIN_COORDINATE,
      z: -MAX_MAP_PIN_COORDINATE,
    }) +
  MAX_OPENED_CHEST_COUNT * getListEntryLength(MAX_SAVE_ID) +
  MAX_CLEARED_CAMP_COUNT *
    getListEntryLength({ id: MAX_SAVE_ID, position: { x: MAX_SAVE_NUMBER, z: MAX_SAVE_NUMBER } }) +
  MAX_MINED_OUTCROP_COUNT * getListEntryLength({ id: MAX_SAVE_ID, minedAt: MAX_SAVE_INSTANT }) +
  MAX_CLEARED_DOMAIN_COUNT * getListEntryLength(MAX_SAVE_ID) +
  MAX_SETTLED_SEELIE_COUNT * getListEntryLength(MAX_SAVE_ID) +
  MAX_SOLVED_PUZZLE_COUNT * getListEntryLength(MAX_SAVE_ID) +
  PARTY_TEAM_MAX_COUNT *
    getListEntryLength({
      characterIds: Array.from({ length: PARTY_TEAM_SIZE }, () => MAX_SAVE_NUMBER),
      name: "x".repeat(MAX_PARTY_TEAM_NAME_LENGTH),
    }) +
  MAX_CHARACTER_COUNT * getListEntryLength(MAX_SAVE_NUMBER) +
  MAX_FOUND_OCULUS_COUNT * getListEntryLength(MAX_SAVE_ID) +
  RegionIds.size * getRecordEntryLength({ heldCount: MAX_SAVE_NUMBER, level: MAX_SAVE_NUMBER }) +
  MAX_OFFERING_COUNT * getRecordEntryLength({ heldCounts: {}, level: MAX_SAVE_NUMBER }) +
  MAX_OFFERING_COUNT * MAX_OFFERING_ITEM_KIND_COUNT * getRecordEntryLength(MAX_SAVE_NUMBER) +
  Object.keys(ArchiveSection).length * MAX_ARCHIVE_ENTRY_COUNT * getListEntryLength(MAX_SAVE_NUMBER) +
  MAX_ARCHIVE_KILL_COUNT * getRecordEntryLength(MAX_SAVE_NUMBER) +
  MAX_SHOWN_TIP_COUNT * getListEntryLength(MAX_SAVE_NUMBER) +
  MAX_WISH_HISTORY_COUNT *
    getListEntryLength({ bannerKind: LONGEST_BANNER_KIND, itemId: MAX_SAVE_NUMBER, time: MAX_SAVE_INSTANT }) +
  MAX_STORED_INVENTORY_ITEM_COUNT * LONGEST_INVENTORY_ITEM_LENGTH +
  QUICK_SWAP_GADGET_LIMIT * getListEntryLength(MAX_SAVE_NUMBER);
// A new player's bag, which holds nothing until the world gives it something
const EMPTY_INVENTORY_SAVE: InventorySave = { items: [], nextId: 0, quickSwapItemIds: [] };
// Mondstadt's Reputation at its first level, with no EXP toward the next
const EMPTY_REPUTATION_SAVE: ReputationProgress = { exp: 0, level: 1 };
// A new player's party as the game starts one: the four default teams, the starting team deployed with its characters
// On the field, and nobody down
const EMPTY_PARTY_SAVE: PartySave = {
  activeIndex: 0,
  deployedTeamIndex: 0,
  downCharacterIds: [],
  teams: Array.from({ length: DEFAULT_PARTY_TEAM_COUNT }, (_value, index) => ({
    characterIds: index === 0 ? [...STARTING_TEAM_CHARACTER_IDS] : [],
    name: "",
  })),
};
// A new player's save: the wallet as a new player's holds it, its Original Resin at zero, and nothing Else. The
// Starting Original Resin is the game's cap, which createStartingGenshinSave sets from the record. The instants are ISO
// Strings, as the save stores them
export const EMPTY_GENSHIN_SAVE: GenshinSave = {
  achievements: {},
  adventureExp: 0,
  adventureRankRewardsClaimed: [],
  archive: { kills: {}, progress: toArchiveProgressSave(new Map()) },
  cardGameExp: 0,
  cardGameRewardedGameIds: [],
  characters: [],
  characterTrials: { claimedStageIds: [] },
  clearedCamps: [],
  clearedDomains: [],
  commissionDay: {
    claimedCommissionIds: [],
    dealtAt: "1970-01-01T00:00:00Z",
    dealtCommissions: [],
    isBonusClaimed: false,
  },
  companionshipExp: {},
  cooking: { learnedRecipeIds: [], processingJobs: {}, proficiencies: {} },
  crafting: { craftedCounts: {}, learnedRecipeIds: [] },
  encounterPoints: { earnedOn: "1970-01-01T00:00:00Z", halfPoints: 0 },
  enemyRespawns: {},
  homePlacements: [],
  homePlantings: [],
  homeProgress: {
    claimedRewardIds: [],
    companionIds: [],
    learnedBlueprintIds: [],
    madeBlueprintIds: [],
    orders: [],
    realmBounty: 0,
    realmBountyAccruedAt: "1970-01-01T00:00:00Z",
    realmCurrency: 0,
    realmCurrencyAccruedAt: "1970-01-01T00:00:00Z",
    trustExp: 0,
  },
  inventory: EMPTY_INVENTORY_SAVE,
  investigationDay: { count: 0, dayKey: "" },
  longTermEncounterPoints: { halfPoints: 0, majorVersion: 0 },
  mails: [],
  namecardItemId: 0,
  offerings: {},
  openedChests: [],
  party: EMPTY_PARTY_SAVE,
  puzzles: { settledSeelieIds: [], solvedPuzzleIds: [] },
  quests: {},
  reputation: EMPTY_REPUTATION_SAVE,
  reputationBountyClaimedAts: [],
  reputationRequestClaimedAts: [],
  shopPurchases: [],
  spiralAbyss: {},
  statues: { foundOculusIds: [], regions: {} },
  tips: { queued: [], shown: [] },
  travelerName: "",
  unlockedLandmarks: [],
  wallet: {
    currencies: { ...EMPTY_CURRENCIES },
    originalResinChangedAt: "1970-01-01T00:00:00Z",
    primogemResinRefillCount: 0,
    primogemResinRefillDay: "1970-01-01",
  },
  wishHistory: [],
  wishPity: InitialBannerKindWishPityMap,
  worldLevelAdjustment: { isLowered: false },
};

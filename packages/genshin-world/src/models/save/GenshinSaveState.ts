import type { AchievementProgress } from "#src/models/achievement/AchievementProgress";
import type { WorldLevelAdjustment } from "#src/models/adventureRank/WorldLevelAdjustment";
import type { ArchiveKills } from "#src/models/archive/ArchiveKills";
import type { ArchiveProgress } from "#src/models/archive/ArchiveProgress";
import type { TrounceBlossom } from "#src/models/bosses/TrounceBlossom";
import type { Character } from "#src/models/character/Character";
import type { CommissionDay } from "#src/models/commission/CommissionDay";
import type { EncounterPoints } from "#src/models/commission/EncounterPoints";
import type { LongTermEncounterPoints } from "#src/models/commission/LongTermEncounterPoints";
import type { CookingProgress } from "#src/models/cooking/CookingProgress";
import type { ProcessingJob } from "#src/models/cooking/ProcessingJob";
import type { CraftingProgress } from "#src/models/crafting/CraftingProgress";
import type { Expedition } from "#src/models/expedition/Expedition";
import type { ClearedCamp } from "#src/models/exploration/ClearedCamp";
import type { ForgingSave } from "#src/models/forging/ForgingSave";
import type { MinedOutcrop } from "#src/models/gathering/MinedOutcrop";
import type { HomePlacement } from "#src/models/home/HomePlacement";
import type { HomePlanting } from "#src/models/home/HomePlanting";
import type { HomeProgress } from "#src/models/home/HomeProgress";
import type { Inventory } from "#src/models/inventory/Inventory";
import type { Wallet } from "#src/models/inventory/Wallet";
import type { InvestigationDay } from "#src/models/investigation/InvestigationDay";
import type { MailSave } from "#src/models/mail/MailSave";
import type { MapPin } from "#src/models/map/MapPin";
import type { OfferingProgressSave } from "#src/models/offering/OfferingProgressSave";
import type { Party } from "#src/models/party/Party";
import type { QuestProgress } from "#src/models/quest/QuestProgress";
import type { ReputationBountyHunt } from "#src/models/reputation/ReputationBountyHunt";
import type { ReputationProgress } from "#src/models/reputation/ReputationProgress";
import type { TravelerBirthdaySave } from "#src/models/save/TravelerBirthdaySave";
import type { RegionId } from "#src/models/shared/RegionId";
import type { ShopPurchase } from "#src/models/shop/ShopPurchase";
import type { AbyssProgress } from "#src/models/spiralAbyss/AbyssProgress";
import type { StatueRegionProgressSave } from "#src/models/statue/StatueProgressSave";
import type { WishDrawSave } from "#src/models/wish/WishDrawSave";
import type { WishPity } from "#src/models/wish/WishPity";
import type { BannerKind } from "genshin-interface/save";

// The systems a save holds as the world reads them: the bag, the wallet, the ids of the chests opened, each carried
// Quest's progress by its id, the ids of the landmarks resonated with, each achievement's progress by its id, the
// Adventure EXP, Mondstadt's Reputation, each Character's Companionship EXP by its id, the characters held with each
// One's copy count by its id, the day's Commissions with the moment they were dealt, each kind of wish's Counters, the
// Wish history, the Bench's learned recipes and each recipe's Crafted count by its id, the Blacksmith's learned
// Recipes, the Archive's opened entries by Section and its defeat counts by entry id, each offering's progress by its
// Kind, the furnishings placed in the Realm, each Region's Statues of The Seven progress by the Region's id, the
// Ids of the Oculi found, the ids of the Seelies settled and the puzzles solved, the World Level adjustment, the name
// Chosen for The Traveler, the party, the Cooking progress and processing queues, the namecard the profile shows by its
// Item id, and the purchases of each limited Good that still count against its limit. Each defeated enemy's moment of
// Coming back by its spawn key, in the camps with No boss among them, the save's slices convert to and from these
export interface GenshinSaveState {
  achievementProgressMap: ReadonlyMap<number, AchievementProgress>;
  adventureExp: number;
  adventureRankRewardsClaimed: number[];
  archiveKillsMap: ArchiveKills;
  archiveProgressMap: ArchiveProgress;
  // Each defeated boss's moment of defeat by its spawn key, on the server's clock
  bossDefeatMap: ReadonlyMap<string, string>;
  cardGameExp: number;
  cardGameRewardedGameIds: number[];
  characterCopyCountMap: ReadonlyMap<number, number>;
  characters: Character[];
  characterTrialClaimedStageIds: ReadonlySet<number>;
  clearedCamps: readonly ClearedCamp[];
  clearedDomainIds: ReadonlySet<string>;
  commissionDay: CommissionDay;
  companionshipExpMap: ReadonlyMap<number, number>;
  cookingProgress: CookingProgress;
  craftedCountMap: ReadonlyMap<number, number>;
  craftingProgress: CraftingProgress;
  encounterPoints: EncounterPoints;
  enemyRespawnMap: ReadonlyMap<string, string>;
  expeditions: Expedition[];
  // The catches each stock holds that are not yet back, by the stock's key, so a stock refills fish by fish
  fishingCatchAts: ReadonlyMap<string, readonly Temporal.Instant[]>;
  forging?: ForgingSave | undefined;
  foundOculusIds: ReadonlySet<string>;
  homePlacements: HomePlacement[];
  homePlantings: HomePlanting[];
  homeProgress: HomeProgress;
  inventory: Inventory;
  investigationDay: InvestigationDay;
  lastBirthdayMailYear?: number | undefined;
  // The last teleport that landed in each area, by the area's id, and the one that landed outside every area under the
  // Empty id, none before the player's first
  lastTeleportAts: ReadonlyMap<string, Temporal.Instant>;
  longTermEncounterPoints: LongTermEncounterPoints;
  mails: MailSave[];
  mapPins: readonly MapPin[];
  minedOutcrops: readonly MinedOutcrop[];
  namecardItemId: number;
  offeringProgressMap: ReadonlyMap<string, OfferingProgressSave>;
  openedChestIds: ReadonlySet<string>;
  party: Party;
  processingJobs: Record<number, ProcessingJob>;
  quests: ReadonlyMap<string, QuestProgress>;
  queuedTipIds: readonly number[];
  regionStatueProgressMap: ReadonlyMap<RegionId, StatueRegionProgressSave>;
  reputation: ReputationProgress;
  reputationBountyClaimedAts: readonly Temporal.Instant[];
  reputationBountyHunt?: ReputationBountyHunt | undefined;
  reputationRequestClaimedAts: readonly Temporal.Instant[];
  settledSeelieIds: ReadonlySet<string>;
  shopPurchases: ShopPurchase[];
  shownTipIds: ReadonlySet<number>;
  solvedPuzzleIds: ReadonlySet<string>;
  // The Abyss's progress by cycle, keyed as the save keys it
  spiralAbyssProgressMap: ReadonlyMap<string, AbyssProgress>;
  travelerBirthday?: TravelerBirthdaySave | undefined;
  travelerName: string;
  // The Trounce Blossoms the defeated bosses left, each by the spawn key its boss fell under
  trounceBlossoms: ReadonlyMap<string, TrounceBlossom>;
  unlockedLandmarkIds: ReadonlySet<string>;
  wallet: Wallet;
  wishHistory: WishDrawSave[];
  wishPityMap: Readonly<Record<BannerKind, Readonly<WishPity>>>;
  worldLevelAdjustment: WorldLevelAdjustment;
}

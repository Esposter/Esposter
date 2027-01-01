import { achievementProgressSaveSchema } from "#src/models/achievement/AchievementProgressSave";
import { adventureExpSaveSchema } from "#src/models/adventureRank/AdventureExpSave";
import { worldLevelAdjustmentSaveSchema } from "#src/models/adventureRank/WorldLevelAdjustmentSave";
import { archiveSaveSchema } from "#src/models/archive/ArchiveSave";
import { trounceBlossomsSaveSchema } from "#src/models/bosses/TrounceBlossomsSave";
import { characterSaveSchema } from "#src/models/character/CharacterSave";
import { openedChestSaveSchema } from "#src/models/chest/OpenedChestSave";
import { commissionDaySaveSchema } from "#src/models/commission/CommissionDaySave";
import { encounterPointsSaveSchema } from "#src/models/commission/EncounterPointsSave";
import { longTermEncounterPointsSaveSchema } from "#src/models/commission/LongTermEncounterPointsSave";
import { cookingSaveSchema } from "#src/models/cooking/CookingSave";
import { craftingSaveSchema } from "#src/models/crafting/CraftingSave";
import { clearedDomainSaveSchema } from "#src/models/domains/ClearedDomainSave";
import { bossDefeatSaveSchema } from "#src/models/enemy/BossDefeatSave";
import { enemyRespawnSaveSchema } from "#src/models/enemy/EnemyRespawnSave";
import { expeditionsSaveSchema } from "#src/models/expedition/expeditionsSaveSchema";
import { clearedCampSchema } from "#src/models/exploration/ClearedCamp";
import { fishingCatchesSaveSchema } from "#src/models/fishing/fishingCatchesSaveSchema";
import { forgingSaveSchema } from "#src/models/forging/ForgingSave";
import { companionshipExpSaveSchema } from "#src/models/friendship/CompanionshipExpSave";
import { minedOutcropSaveSchema } from "#src/models/gathering/MinedOutcropSave";
import { cardGameExpSaveSchema } from "#src/models/gcg/CardGameExpSave";
import { homePlacementSaveSchema } from "#src/models/home/HomePlacementSave";
import { homePlantingSaveSchema } from "#src/models/home/HomePlantingSave";
import { homeProgressSaveSchema } from "#src/models/home/HomeProgressSave";
import { inventorySaveSchema } from "#src/models/inventory/InventorySave";
import { walletSaveSchema } from "#src/models/inventory/WalletSave";
import { investigationDaySaveSchema } from "#src/models/investigation/InvestigationDaySave";
import { mailSaveSchema } from "#src/models/mail/MailSave";
import { lastTeleportsSaveSchema } from "#src/models/map/LastTeleportsSave";
import { mapPinsSaveSchema } from "#src/models/map/MapPin";
import { unlockedLandmarkSaveSchema } from "#src/models/map/UnlockedLandmarkSave";
import { offeringsSaveSchema } from "#src/models/offering/offeringsSaveSchema";
import { partySaveSchema } from "#src/models/party/PartySave";
import { puzzleProgressSaveSchema } from "#src/models/puzzle/PuzzleProgressSave";
import { questProgressSaveSchema } from "#src/models/quest/QuestProgressSave";
import { reputationBountyHuntSaveSchema } from "#src/models/reputation/ReputationBountyHuntSave";
import { reputationProgressSaveSchema } from "#src/models/reputation/ReputationProgressSave";
import { travelerBirthdaySaveSchema } from "#src/models/save/TravelerBirthdaySave";
import { shopPurchaseSaveSchema } from "#src/models/shop/ShopPurchaseSave";
import { spiralAbyssSaveSchema } from "#src/models/spiralAbyss/SpiralAbyssSave";
import { statueProgressSaveSchema } from "#src/models/statue/StatueProgressSave";
import { tipSaveSchema } from "#src/models/tip/TipSave";
import { characterTrialSaveSchema } from "#src/models/trial/CharacterTrialSave";
import { wishDrawSaveSchema } from "#src/models/wish/WishDrawSave";
import { wishPityMapSaveSchema } from "#src/models/wish/WishPityMapSave";
import { MAX_ADVENTURE_RANK } from "#src/services/adventureRank/constants";
import { MAX_STORED_MAIL_COUNT } from "#src/services/mail/constants";
import { REPUTATION_WEEKLY_CLAIM_LIMIT } from "#src/services/reputation/constants";
import {
  GCG_REWARDABLE_GAME_COUNT,
  MAX_CHARACTER_COUNT,
  MAX_CLEARED_CAMP_COUNT,
  MAX_GENSHIN_SAVE_LENGTH,
  MAX_MINED_OUTCROP_COUNT,
  MAX_SAVE_INSTANT_LENGTH,
  MAX_SHOP_PURCHASE_COUNT,
  MAX_TRAVELER_NAME_LENGTH,
  MAX_WISH_HISTORY_COUNT,
} from "#src/services/save/constants";
import { createUniqueArraySchema, createUniquePrimitiveArraySchema } from "@esposter/shared";
import { z } from "zod";

// The whole of a player's Genshin save: one key per system, each system's slice owned beside its model. The save holds
// What the player did and nothing derived, so a rule reads its value again on load
export const genshinSaveSchema = z
  .object({
    achievements: achievementProgressSaveSchema,
    adventureExp: adventureExpSaveSchema,
    adventureRankRewardsClaimed: createUniquePrimitiveArraySchema(z.int().min(2).max(MAX_ADVENTURE_RANK)).max(
      MAX_ADVENTURE_RANK - 1,
    ),
    // The entries the Archive has opened and the defeats it has counted
    archive: archiveSaveSchema,
    // Each defeated boss's moment of defeat by its spawn key, on the server's clock. A boss stays down until its
    // Blossom's claim or a teleport out of its area after the defeat, so a reload keeps it down. Absent until a boss is
    // Defeated
    bossDefeats: bossDefeatSaveSchema.optional(),
    cardGameExp: cardGameExpSaveSchema,
    cardGameRewardedGameIds: createUniquePrimitiveArraySchema(z.int().positive()).max(GCG_REWARDABLE_GAME_COUNT),
    // The characters the player holds, each once by its id, with the copies a wish has granted it
    characters: createUniqueArraySchema(characterSaveSchema, "id").max(MAX_CHARACTER_COUNT),
    // The character trials' stages whose first clear has paid its reward, each by its id
    characterTrials: characterTrialSaveSchema,
    // The camps the player has cleared, each once by its id, with the point it stands at
    clearedCamps: createUniqueArraySchema(clearedCampSchema, "id").max(MAX_CLEARED_CAMP_COUNT),
    // The one-time domains cleared, each once, so a repeat clear gives nothing
    clearedDomains: clearedDomainSaveSchema,
    // The day's four commissions and the moment they were dealt, a day dealt before the daily reset being dealt again
    commissionDay: commissionDaySaveSchema,
    companionshipExp: companionshipExpSaveSchema,
    // The cooking: the dishes learned, each dish's proficiency and each processing's queue, each by its id
    cooking: cookingSaveSchema,
    crafting: craftingSaveSchema,
    // The Encounter Points held and the daily reset they were earned on, with no default, as the other slices have none
    encounterPoints: encounterPointsSaveSchema,
    // Each defeated enemy's moment of coming back, by its spawn key, for the camps with no boss among them
    // On the server's clock
    enemyRespawns: enemyRespawnSaveSchema,
    expeditions: expeditionsSaveSchema.optional(),
    // The fish caught from each stock that are not yet back, by the stock's key, each held until its seventy-two hours
    // Have run. Absent while no fish is caught from any stock
    fishingCatchAts: fishingCatchesSaveSchema.optional(),
    // The forge's learned recipes, paid orders and charge against the daily cap
    forging: forgingSaveSchema.optional(),
    // The furnishings placed in the realm, each with the area it stands in and where, in the order they were placed
    homePlacements: homePlacementSaveSchema,
    // The seeds the realm's garden holds, each on its plot, with the instant it was planted at
    homePlantings: homePlantingSaveSchema,
    // The realm's progress: the Trust EXP, blueprints, queues, companions, one-time rewards given, and the stores as
    // They stood
    homeProgress: homeProgressSaveSchema,
    inventory: inventorySaveSchema,
    // The game day's investigations: how many were made, up to the daily cap, and when the day's count began
    // (empty before the day's first investigation)
    investigationDay: investigationDaySaveSchema,
    // The game year of the last birthday delivery, even after its letter was deleted
    lastBirthdayMailYear: z.int().positive().optional(),
    // The last teleport into each area, which holds a boss down until a teleport lands outside its area after
    // Its defeat. Absent before the player's first teleport
    lastTeleportAts: lastTeleportsSaveSchema.optional(),
    // The Long-Term Encounter Points held and the major version they were earned in, reset when the major version moves
    // On
    longTermEncounterPoints: longTermEncounterPointsSaveSchema,
    // The mails the player holds, each once per delivery by its id and when it was delivered, with whether it was
    // Claimed and read
    mails: createUniqueArraySchema(mailSaveSchema, ["id", "deliveredAt"]).max(MAX_STORED_MAIL_COUNT),
    // The pins the player placed on the map, each once by its place, absent while none is placed
    mapPins: mapPinsSaveSchema.optional(),
    // The mining outcrops mined since the last reset, each once by its place's id, absent while none is mined
    minedOutcrops: createUniqueArraySchema(minedOutcropSaveSchema, "id").max(MAX_MINED_OUTCROP_COUNT).optional(),
    // The namecard the profile shows, by its item id
    namecardItemId: z.int().nonnegative(),
    offerings: offeringsSaveSchema,
    openedChests: openedChestSaveSchema,
    // The party: its teams, the one deployed, the member on the field and the characters down
    party: partySaveSchema,
    // The Seelies settled in their courts and the puzzles solved, each by its id
    puzzles: puzzleProgressSaveSchema,
    quests: questProgressSaveSchema,
    reputation: reputationProgressSaveSchema,
    // The moments the bounty claims were made, the ones before the week's reset no longer counted
    reputationBountyClaimedAts: z
      .array(z.iso.datetime().max(MAX_SAVE_INSTANT_LENGTH))
      .max(REPUTATION_WEEKLY_CLAIM_LIMIT),
    // The Mondstadt bounty the player has taken and not yet claimed, absent while none is taken
    reputationBountyHunt: reputationBountyHuntSaveSchema.optional(),
    // The moments the request claims were made, the ones before the week's reset no longer counted
    reputationRequestClaimedAts: z
      .array(z.iso.datetime().max(MAX_SAVE_INSTANT_LENGTH))
      .max(REPUTATION_WEEKLY_CLAIM_LIMIT),
    // The goods bought that still count against a limit, each good once, with how many were bought in its refresh
    // Window
    shopPurchases: z.array(shopPurchaseSaveSchema).max(MAX_SHOP_PURCHASE_COUNT),
    // The Spiral Abyss's progress by cycle: the Corridor's one cycle, and each Moon Spire period by its id
    spiralAbyss: spiralAbyssSaveSchema,
    // The statues' progress in each region, and the Oculi found
    statues: statueProgressSaveSchema,
    // The tips the world has shown, each once by its id
    tips: tipSaveSchema,
    // The Traveler's birthday once the profile sets it, absent until then
    travelerBirthday: travelerBirthdaySaveSchema.optional(),
    // The name the player chose for the Traveler, empty while none is chosen
    travelerName: z.string().max(MAX_TRAVELER_NAME_LENGTH),
    // The Trounce Blossoms the defeated bosses left, each by the spawn key its boss fell under, with the newest claims
    // Kept
    trounceBlossoms: trounceBlossomsSaveSchema.optional(),
    unlockedLandmarks: unlockedLandmarkSaveSchema,
    wallet: walletSaveSchema,
    // The draws of the wish history, the newest last, each within the window the wish screen keeps
    wishHistory: z.array(wishDrawSaveSchema).max(MAX_WISH_HISTORY_COUNT),
    wishPity: wishPityMapSaveSchema,
    worldLevelAdjustment: worldLevelAdjustmentSaveSchema,
  })
  .refine((save) => JSON.stringify(save).length <= MAX_GENSHIN_SAVE_LENGTH, { error: "The save is too large" });

export type GenshinSave = z.infer<typeof genshinSaveSchema>;

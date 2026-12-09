import type { GenshinSave } from "#src/models/save/GenshinSave";
import type { GenshinSaveState } from "#src/models/save/GenshinSaveState";

import { toCharacterSaves } from "#src/services/save/toCharacterSaves";
import { toCharacterTrialSave } from "#src/services/save/toCharacterTrialSave";
import { toCommissionDaySave } from "#src/services/save/toCommissionDaySave";
import { toEncounterPointsSave } from "#src/services/save/toEncounterPointsSave";
import { toHomePlantingSave } from "#src/services/save/toHomePlantingSave";
import { toHomeProgressSave } from "#src/services/save/toHomeProgressSave";
import { toInvestigationDaySave } from "#src/services/save/toInvestigationDaySave";
import { toPartySave } from "#src/services/save/toPartySave";
import { toSpiralAbyssSave } from "#src/services/save/toSpiralAbyssSave";
import { toTrounceBlossomSave } from "#src/services/save/toTrounceBlossomSave";

// The save slices the world's composables hold, the stores' slices being collected beside them by the save sync
export const toComposableGenshinSave = ({
  bossDefeatMap,
  cardGameExp,
  cardGameRewardedGameIds,
  characterCopyCountMap,
  characters,
  characterTrialClaimedStageIds,
  clearedCamps,
  clearedDomainIds,
  commissionDay,
  companionshipExpMap,
  encounterPoints,
  enemyRespawnMap,
  fishingCatchAts,
  homePlacements,
  homePlantings,
  homeProgress,
  investigationDay,
  lastTeleportAts,
  longTermEncounterPoints,
  minedOutcrops,
  namecardItemId,
  offeringProgressMap,
  party,
  queuedTipIds,
  shownTipIds,
  spiralAbyssProgressMap,
  travelerBirthday,
  travelerName,
  trounceBlossoms,
}: Pick<
  GenshinSaveState,
  | "bossDefeatMap"
  | "cardGameExp"
  | "cardGameRewardedGameIds"
  | "characterCopyCountMap"
  | "characters"
  | "characterTrialClaimedStageIds"
  | "clearedCamps"
  | "clearedDomainIds"
  | "commissionDay"
  | "companionshipExpMap"
  | "encounterPoints"
  | "enemyRespawnMap"
  | "fishingCatchAts"
  | "homePlacements"
  | "homePlantings"
  | "homeProgress"
  | "investigationDay"
  | "lastTeleportAts"
  | "longTermEncounterPoints"
  | "minedOutcrops"
  | "namecardItemId"
  | "offeringProgressMap"
  | "party"
  | "queuedTipIds"
  | "shownTipIds"
  | "spiralAbyssProgressMap"
  | "travelerBirthday"
  | "travelerName"
  | "trounceBlossoms"
>): Pick<
  GenshinSave,
  | "bossDefeats"
  | "cardGameExp"
  | "cardGameRewardedGameIds"
  | "characters"
  | "characterTrials"
  | "clearedCamps"
  | "clearedDomains"
  | "commissionDay"
  | "companionshipExp"
  | "encounterPoints"
  | "enemyRespawns"
  | "fishingCatchAts"
  | "homePlacements"
  | "homePlantings"
  | "homeProgress"
  | "investigationDay"
  | "lastTeleportAts"
  | "longTermEncounterPoints"
  | "minedOutcrops"
  | "namecardItemId"
  | "offerings"
  | "party"
  | "spiralAbyss"
  | "tips"
  | "travelerBirthday"
  | "travelerName"
  | "trounceBlossoms"
> => ({
  ...(bossDefeatMap.size > 0 && { bossDefeats: Object.fromEntries(bossDefeatMap) }),
  cardGameExp,
  cardGameRewardedGameIds,
  characters: toCharacterSaves(characters, characterCopyCountMap),
  characterTrials: toCharacterTrialSave(characterTrialClaimedStageIds),
  clearedCamps: [...clearedCamps],
  clearedDomains: [...clearedDomainIds],
  commissionDay: toCommissionDaySave(commissionDay),
  companionshipExp: Object.fromEntries([
    ...companionshipExpMap,
    ...characters.map(({ friendshipExp, id }): [number, number] => [id, friendshipExp]),
  ]),
  encounterPoints: toEncounterPointsSave(encounterPoints),
  enemyRespawns: Object.fromEntries(enemyRespawnMap),
  ...(fishingCatchAts.size > 0 && {
    fishingCatchAts: Object.fromEntries(
      Array.from(fishingCatchAts, ([stockKey, caughtAts]) => [
        stockKey,
        caughtAts.map((caughtAt) => caughtAt.toString()),
      ]),
    ),
  }),
  homePlacements,
  homePlantings: homePlantings.map((planting) => toHomePlantingSave(planting)),
  homeProgress: toHomeProgressSave(homeProgress),
  investigationDay: toInvestigationDaySave(investigationDay),
  ...(lastTeleportAts.size > 0 && {
    lastTeleportAts: Object.fromEntries(
      Array.from(lastTeleportAts, ([areaId, landedAt]) => [areaId, landedAt.toString()]),
    ),
  }),
  longTermEncounterPoints,
  ...(minedOutcrops.length > 0 && {
    minedOutcrops: minedOutcrops.map(({ id, minedAt }) => ({ id, minedAt: minedAt.toString() })),
  }),
  namecardItemId,
  offerings: Object.fromEntries(offeringProgressMap),
  party: toPartySave(party),
  spiralAbyss: toSpiralAbyssSave(spiralAbyssProgressMap),
  tips: { queued: [...queuedTipIds], shown: [...shownTipIds] },
  ...(travelerBirthday && { travelerBirthday }),
  travelerName,
  ...(trounceBlossoms.size > 0 && {
    trounceBlossoms: Object.fromEntries(
      Array.from(trounceBlossoms, ([spawnKey, trounceBlossom]) => [spawnKey, toTrounceBlossomSave(trounceBlossom)]),
    ),
  }),
});

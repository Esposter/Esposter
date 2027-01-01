import { ScreenKind } from "#src/models/screen/ScreenKind";
import { ScreenRecordKey } from "#src/models/screen/ScreenRecordKey";

// The records each screen reads as it opens. A screen with none is not listed
export const ScreenKindRecordKeysMap: Partial<Record<ScreenKind, readonly ScreenRecordKey[]>> = {
  [ScreenKind.Character]: [ScreenRecordKey.TalentUpgradeMap],
  [ScreenKind.Cooking]: [ScreenRecordKey.CookingTalents],
  [ScreenKind.Crafting]: [ScreenRecordKey.CraftingRecipes, ScreenRecordKey.CraftingStrongboxes],
  [ScreenKind.Domain]: [ScreenRecordKey.DomainChallengeLevels],
  [ScreenKind.Expedition]: [
    ScreenRecordKey.ExpeditionLimitAdds,
    ScreenRecordKey.ExpeditionPassives,
    ScreenRecordKey.ExpeditionPlaces,
  ],
  [ScreenKind.Forge]: [ScreenRecordKey.ForgeDailyPointCap, ScreenRecordKey.ForgeRecipes, ScreenRecordKey.ForgeTalents],
  [ScreenKind.Inventory]: [
    ScreenRecordKey.CraftingRecipes,
    ScreenRecordKey.Dishes,
    ScreenRecordKey.ForgeRecipes,
    ScreenRecordKey.HomeBlueprints,
  ],
  [ScreenKind.PaimonsBargains]: [ScreenRecordKey.ShopIdShopGoodMap, ScreenRecordKey.PaimonsBargainsRotation],
  [ScreenKind.Processing]: [ScreenRecordKey.ProcessingRecipes],
  [ScreenKind.Shop]: [ScreenRecordKey.ShopIdShopGoodMap],
  [ScreenKind.Weapon]: [ScreenRecordKey.WeaponLevelRequiredExps],
  [ScreenKind.Wish]: [ScreenRecordKey.WishSchedule, ScreenRecordKey.CharacterTrials],
};

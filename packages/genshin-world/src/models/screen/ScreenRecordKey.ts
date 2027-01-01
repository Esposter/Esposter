// The name each record a screen reads is held under, the keys of ScreenRecords
export const ScreenRecordKey = {
  CharacterTrials: "characterTrials",
  CookingTalents: "cookingTalents",
  CraftingRecipes: "craftingRecipes",
  CraftingStrongboxes: "craftingStrongboxes",
  Dishes: "dishes",
  DomainChallengeLevels: "domainChallengeLevels",
  ExpeditionLimitAdds: "expeditionLimitAdds",
  ExpeditionPassives: "expeditionPassives",
  ExpeditionPlaces: "expeditionPlaces",
  ForgeDailyPointCap: "forgeDailyPointCap",
  ForgeRecipes: "forgeRecipes",
  ForgeTalents: "forgeTalents",
  HomeBlueprints: "homeBlueprints",
  PaimonsBargainsRotation: "paimonsBargainsRotation",
  ProcessingRecipes: "processingRecipes",
  ShopIdShopGoodMap: "shopIdShopGoodMap",
  TalentUpgradeMap: "talentUpgradeMap",
  WeaponLevelRequiredExps: "weaponLevelRequiredExps",
  WishSchedule: "wishSchedule",
} as const;
export type ScreenRecordKey = (typeof ScreenRecordKey)[keyof typeof ScreenRecordKey];

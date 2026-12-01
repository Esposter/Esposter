import type { ExcelAvatarLevelRow } from "#src/models/genshinAssets/stats/ExcelAvatarLevelRow";
import type { ExcelCurveRow } from "#src/models/genshinAssets/stats/ExcelCurveRow";
import type { ExcelElementCoeffRow } from "#src/models/genshinAssets/stats/ExcelElementCoeffRow";
import type { ExcelForgeUpdateRow } from "#src/models/genshinAssets/stats/ExcelForgeUpdateRow";
import type { ExcelMaterialRow } from "#src/models/genshinAssets/stats/ExcelMaterialRow";
import type { ExcelProudSkillRow } from "#src/models/genshinAssets/stats/ExcelProudSkillRow";
import type { ExcelReliquaryRow } from "#src/models/genshinAssets/stats/ExcelReliquaryRow";
import type { ExcelWeaponLevelRow } from "#src/models/genshinAssets/stats/ExcelWeaponLevelRow";
import type { HostedAssetPublication } from "#src/models/hostedAssets/HostedAssetPublication";

import { RELIQUARY_TABLE_NAME } from "#src/services/genshinAssets/archive/constants";
import { MATERIAL_TABLE_NAME } from "#src/services/genshinAssets/items/constants";
import { compareExperienceDescending } from "#src/services/genshinAssets/stats/compareExperienceDescending";
import {
  ARTIFACT_EXP_ITEM_USE,
  AVATAR_LEVEL_TABLE_NAME,
  CHARACTER_EXP_ITEM_USE,
  ELEMENT_COEFF_TABLE_NAME,
  WEAPON_EXP_ITEM_USE,
} from "#src/services/genshinAssets/stats/constants";
import { getArtifactMainAffixCurves } from "#src/services/genshinAssets/stats/getArtifactMainAffixCurves";
import { getArtifactMainAffixPools } from "#src/services/genshinAssets/stats/getArtifactMainAffixPools";
import { getArtifactRarityDatas } from "#src/services/genshinAssets/stats/getArtifactRarityDatas";
import { getArtifactSetDatas } from "#src/services/genshinAssets/stats/getArtifactSetDatas";
import { getCharacterConstellationKits } from "#src/services/genshinAssets/stats/getCharacterConstellationKits";
import { getCharacterDatas } from "#src/services/genshinAssets/stats/getCharacterDatas";
import { getCharacterSkillKits } from "#src/services/genshinAssets/stats/getCharacterSkillKits";
import { getCharacterTalentKits } from "#src/services/genshinAssets/stats/getCharacterTalentKits";
import { getExpMaterials } from "#src/services/genshinAssets/stats/getExpMaterials";
import { getItemCategoryRoomMap } from "#src/services/genshinAssets/stats/getItemCategoryRoomMap";
import { getMasterlessLevelLifts } from "#src/services/genshinAssets/stats/getMasterlessLevelLifts";
import { getResinParam } from "#src/services/genshinAssets/stats/getResinParam";
import { getWeaponDatas } from "#src/services/genshinAssets/stats/getWeaponDatas";
import { toArtifactSlotMainPropDepotMap } from "#src/services/genshinAssets/stats/toArtifactSlotMainPropDepotMap";
import { toCharacterExpToNext } from "#src/services/genshinAssets/stats/toCharacterExpToNext";
import { toForgeQueuePlayerLevels } from "#src/services/genshinAssets/stats/toForgeQueuePlayerLevels";
import { toGrowCurves } from "#src/services/genshinAssets/stats/toGrowCurves";
import { toLevelCoefficients } from "#src/services/genshinAssets/stats/toLevelCoefficients";
import { toTalentTables } from "#src/services/genshinAssets/stats/toTalentTables";
import { toTalentUpgradeMap } from "#src/services/genshinAssets/stats/toTalentUpgradeMap";
import { toWeaponLevelRequiredExps } from "#src/services/genshinAssets/stats/toWeaponLevelRequiredExps";
import { writeTalentTables } from "#src/services/genshinAssets/stats/writeTalentTables";
import { readExcelTable } from "#src/services/genshinText/readExcelTable";
import { GameDataset } from "genshin-world/definitions";

// The roster, each character's skill sets, the weapons and the artifacts' tables, read from the dump's game tables,
// With the curves they grow along, only those any of them names. Every table is checked against the World's schema as
// It is built, and each character's talent tables become entries of the talent indexes. What the run noted, a property
// No attribute names among it, is returned once each
export const buildStatTables = (): { notes: string[]; publication: HostedAssetPublication } => {
  const notes: string[] = [];
  const characterDatas = getCharacterDatas(notes);
  const weaponDatas = getWeaponDatas(notes);
  const materialRows = readExcelTable<ExcelMaterialRow>(MATERIAL_TABLE_NAME);
  const proudSkillRows = readExcelTable<ExcelProudSkillRow>("ProudSkillExcelConfigData");
  const characterTalentKits = getCharacterTalentKits(proudSkillRows);
  const combatGroupIds = new Set(characterTalentKits.flatMap(({ talentGroupIds }) => Object.values(talentGroupIds)));
  const talentTables = characterTalentKits.map(({ characterId, talentGroupIds }) => ({
    characterId,
    ...toTalentTables(proudSkillRows, new Set(Object.values(talentGroupIds))),
  }));
  const tableMap = {
    artifactExpMaterials: getExpMaterials(materialRows, ARTIFACT_EXP_ITEM_USE),
    artifactMainAffixCurves: getArtifactMainAffixCurves(notes),
    artifactMainAffixPools: getArtifactMainAffixPools(
      toArtifactSlotMainPropDepotMap(readExcelTable<ExcelReliquaryRow>(RELIQUARY_TABLE_NAME)),
    ),
    artifactRarities: getArtifactRarityDatas(),
    artifactSets: getArtifactSetDatas(notes),
    characterConstellationKits: getCharacterConstellationKits(notes),
    characterExpMaterials: getExpMaterials(materialRows, CHARACTER_EXP_ITEM_USE).toSorted(compareExperienceDescending),
    characterExpToNext: toCharacterExpToNext(readExcelTable<ExcelAvatarLevelRow>(AVATAR_LEVEL_TABLE_NAME)),
    characterGrowCurves: toGrowCurves(
      readExcelTable<ExcelCurveRow>("AvatarCurveExcelConfigData"),
      new Set(characterDatas.flatMap(({ growAttributes }) => growAttributes.map(({ curve }) => curve))),
    ),
    characters: characterDatas,
    characterSkillKits: getCharacterSkillKits(),
    characterTalentKits,
    forgeQueuePlayerLevels: toForgeQueuePlayerLevels(readExcelTable<ExcelForgeUpdateRow>("ForgeUpdateExcelConfigData")),
    itemRooms: getItemCategoryRoomMap(),
    levelCoefficients: toLevelCoefficients(readExcelTable<ExcelElementCoeffRow>(ELEMENT_COEFF_TABLE_NAME)),
    masterlessLevelLifts: getMasterlessLevelLifts(),
    resin: getResinParam(),
    talentUpgrades: toTalentUpgradeMap(proudSkillRows, combatGroupIds),
    weaponEnhancementOres: getExpMaterials(materialRows, WEAPON_EXP_ITEM_USE).toSorted(compareExperienceDescending),
    weaponGrowCurves: toGrowCurves(
      readExcelTable<ExcelCurveRow>("WeaponCurveExcelConfigData"),
      new Set(weaponDatas.flatMap(({ growAttributes }) => growAttributes.map(({ curve }) => curve))),
    ),
    weaponLevelRequiredExps: toWeaponLevelRequiredExps(
      readExcelTable<ExcelWeaponLevelRow>("WeaponLevelExcelConfigData"),
    ),
    weapons: weaponDatas,
  };
  return {
    notes: [...new Set(notes)],
    publication: {
      indexes: writeTalentTables(talentTables),
      objects: Object.fromEntries(
        Object.entries(tableMap).map(([stem, table]) => [`${GameDataset.Stats}/${stem}`, table]),
      ),
    },
  };
};

import type { StatTables } from "#src/models/character/StatTables";

import { GameDataKeys } from "#src/generated/gameDataKeys";
import { parseStatTables } from "#src/services/character/parseStatTables";
import { readLevelCoefficientTables } from "#src/services/combat/readLevelCoefficientTables";
import { readGameData } from "#src/services/data/readGameData";
import { z } from "zod";

// The game's stat tables, as `pnpm -C scripts genshin:assets stats` writes them from the dump's game tables
export const readStatTables = async (gameDataBaseUrl: string): Promise<StatTables> => {
  const [
    artifactExpMaterials,
    artifactMainAffixCurves,
    artifactRarities,
    artifactSets,
    characterExpMaterials,
    characterExpToNext,
    characterGrowCurves,
    characters,
    forgeQueuePlayerLevels,
    levelCoefficientTables,
    masterlessLevelLifts,
    weaponEnhancementOres,
    weaponGrowCurves,
    weapons,
  ] = await Promise.all([
    readGameData(gameDataBaseUrl, GameDataKeys.stats.artifactExpMaterials, z.unknown()),
    readGameData(gameDataBaseUrl, GameDataKeys.stats.artifactMainAffixCurves, z.unknown()),
    readGameData(gameDataBaseUrl, GameDataKeys.stats.artifactRarities, z.unknown()),
    readGameData(gameDataBaseUrl, GameDataKeys.stats.artifactSets, z.unknown()),
    readGameData(gameDataBaseUrl, GameDataKeys.stats.characterExpMaterials, z.unknown()),
    readGameData(gameDataBaseUrl, GameDataKeys.stats.characterExpToNext, z.unknown()),
    readGameData(gameDataBaseUrl, GameDataKeys.stats.characterGrowCurves, z.unknown()),
    readGameData(gameDataBaseUrl, GameDataKeys.stats.characters, z.unknown()),
    readGameData(gameDataBaseUrl, GameDataKeys.stats.forgeQueuePlayerLevels, z.unknown()),
    readLevelCoefficientTables(gameDataBaseUrl),
    readGameData(gameDataBaseUrl, GameDataKeys.stats.masterlessLevelLifts, z.unknown()),
    readGameData(gameDataBaseUrl, GameDataKeys.stats.weaponEnhancementOres, z.unknown()),
    readGameData(gameDataBaseUrl, GameDataKeys.stats.weaponGrowCurves, z.unknown()),
    readGameData(gameDataBaseUrl, GameDataKeys.stats.weapons, z.unknown()),
  ]);
  return parseStatTables({
    artifactExpMaterials,
    artifactMainAffixCurves,
    artifactRarities,
    artifactSets,
    characterExpMaterials,
    characterExpToNext,
    characterGrowCurves,
    characters,
    forgeQueuePlayerLevels,
    levelCoefficientTables,
    masterlessLevelLifts,
    weaponEnhancementOres,
    weaponGrowCurves,
    weapons,
  });
};

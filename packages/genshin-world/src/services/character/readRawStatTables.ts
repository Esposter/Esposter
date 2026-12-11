import type { RawStatTables } from "#src/models/character/RawStatTables";

import { GameDataKeys } from "#src/generated/gameDataKeys";
import { readGameData } from "#src/services/data/readGameData";
import { z } from "zod";

// The game's stat tables as `pnpm -C scripts genshin:assets stats` publishes them, each fetched by its key as its raw
// Value, for parseStatTables to check against its schema
export const readRawStatTables = async (gameDataBaseUrl: string): Promise<RawStatTables> => {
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
    readGameData(gameDataBaseUrl, GameDataKeys.stats.levelCoefficients, z.unknown()),
    readGameData(gameDataBaseUrl, GameDataKeys.stats.masterlessLevelLifts, z.unknown()),
    readGameData(gameDataBaseUrl, GameDataKeys.stats.weaponEnhancementOres, z.unknown()),
    readGameData(gameDataBaseUrl, GameDataKeys.stats.weaponGrowCurves, z.unknown()),
    readGameData(gameDataBaseUrl, GameDataKeys.stats.weapons, z.unknown()),
  ]);
  return {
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
  };
};

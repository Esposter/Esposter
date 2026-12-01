import type { LevelCoefficientTables } from "#src/models/combat/LevelCoefficientTables";

// The game's stat tables as they are fetched, before each is checked against its schema
export interface RawStatTables {
  artifactExpMaterials: unknown;
  artifactMainAffixCurves: unknown;
  artifactRarities: unknown;
  artifactSets: unknown;
  characterExpMaterials: unknown;
  characterExpToNext: unknown;
  characterGrowCurves: unknown;
  characters: unknown;
  forgeQueuePlayerLevels: unknown;
  levelCoefficientTables: LevelCoefficientTables;
  masterlessLevelLifts: unknown;
  weaponEnhancementOres: unknown;
  weaponGrowCurves: unknown;
  weapons: unknown;
}

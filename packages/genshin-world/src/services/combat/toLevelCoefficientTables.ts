import type { LevelCoefficient } from "#src/models/combat/LevelCoefficient";
import type { LevelCoefficientTables } from "#src/models/combat/LevelCoefficientTables";

// Each level's coefficients split into the three tables the combat reads them from, keyed by level
export const toLevelCoefficientTables = (levelCoefficients: readonly LevelCoefficient[]): LevelCoefficientTables => ({
  characterLevelMultiplierMap: Object.fromEntries(
    levelCoefficients.map(({ characterLevelMultiplier, level }) => [level, characterLevelMultiplier]),
  ),
  crystallizeShieldHealthMap: Object.fromEntries(
    levelCoefficients.map(({ crystallizeShieldHealth, level }) => [level, crystallizeShieldHealth]),
  ),
  enemyLevelMultiplierMap: Object.fromEntries(
    levelCoefficients.map(({ enemyLevelMultiplier, level }) => [level, enemyLevelMultiplier]),
  ),
});

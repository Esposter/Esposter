// The level coefficients the combat scales by, each table keyed by the level it is read at: a character's reaction
// Multiplier, an enemy's or the environment's, and a Crystallize shield's health before Elemental Mastery
export interface LevelCoefficientTables {
  characterLevelMultiplierMap: Readonly<Record<number, number>>;
  crystallizeShieldHealthMap: Readonly<Record<number, number>>;
  enemyLevelMultiplierMap: Readonly<Record<number, number>>;
}

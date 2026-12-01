// One row of the game's element coefficient table: the multiplier a reaction scales with, as a character's and as an
// Enemy's, and a Crystallize shield's health before Elemental Mastery. The table's first row names no level, which the
// Dump's reader reads as zero
export interface ExcelElementCoeffRow {
  elementLevelCo: number;
  level: number;
  playerElementLevelCo: number;
  playerShieldLevelCo: number;
}

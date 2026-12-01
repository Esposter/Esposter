import type { ExcelElementCoeffRow } from "#src/models/genshinAssets/stats/ExcelElementCoeffRow";

import { LEVEL_COEFFICIENT_MAX_LEVEL } from "#src/services/genshinAssets/stats/constants";

// The level coefficients of each level the game reaches, from the element coefficient table: a character's reaction
// Multiplier, an enemy's, and a Crystallize shield's health. A row with no level, and a level past the game's last, are
// Left out
export const toLevelCoefficients = (rows: readonly ExcelElementCoeffRow[]) =>
  rows
    .flatMap(({ elementLevelCo, level, playerElementLevelCo, playerShieldLevelCo }) =>
      level < 1 || level > LEVEL_COEFFICIENT_MAX_LEVEL
        ? []
        : [
            {
              characterLevelMultiplier: playerElementLevelCo,
              crystallizeShieldHealth: playerShieldLevelCo,
              enemyLevelMultiplier: elementLevelCo,
              level,
            },
          ],
    )
    .toSorted((firstLevel, secondLevel) => firstLevel.level - secondLevel.level);

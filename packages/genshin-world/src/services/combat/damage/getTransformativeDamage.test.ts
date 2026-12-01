import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { TransformativeReactionType } from "#src/models/combat/TransformativeReactionType";
import { getTransformativeDamage } from "#src/services/combat/damage/getTransformativeDamage";
import { readLevelCoefficientTables } from "#src/services/combat/readLevelCoefficientTables";
import { describe, expect, test } from "vitest";

const { characterLevelMultiplierMap, enemyLevelMultiplierMap } =
  await readLevelCoefficientTables(GAME_DATA_LOCAL_BASE_URL);

describe(getTransformativeDamage, () => {
  const overloadedDamage = 3978.85;

  test.each([
    [TransformativeReactionType.Burning, 361.71],
    [TransformativeReactionType.Swirl, 868.11],
    [TransformativeReactionType.Superconduct, 2170.28],
    [TransformativeReactionType.ElectroCharged, 2893.71],
    [TransformativeReactionType.Bloom, 2893.71],
    [TransformativeReactionType.Overloaded, overloadedDamage],
    [TransformativeReactionType.Shattered, 4340.56],
    [TransformativeReactionType.Burgeon, 4340.56],
    [TransformativeReactionType.Hyperbloom, 4340.56],
  ])("deals %s at %f from a level 90 character with no mastery", (transformativeReactionType, damage) => {
    expect.hasAssertions();

    expect(getTransformativeDamage(transformativeReactionType, 90, 0, 0, characterLevelMultiplierMap)).toBeCloseTo(
      damage,
      2,
    );
  });

  test("prices an enemy's reaction at level 90 from the enemies' table", () => {
    expect.hasAssertions();

    expect(
      getTransformativeDamage(TransformativeReactionType.Overloaded, 90, 0, 0, enemyLevelMultiplierMap),
    ).toBeCloseTo(overloadedDamage * (1202.8137 / 1446.8535), 2);
  });

  test("agrees with the characters' table at level 57, where the two tables last match", () => {
    expect.hasAssertions();

    expect(getTransformativeDamage(TransformativeReactionType.Overloaded, 57, 0, 0, enemyLevelMultiplierMap)).toBe(
      getTransformativeDamage(TransformativeReactionType.Overloaded, 57, 0, 0, characterLevelMultiplierMap),
    );
  });

  test("raises the damage by 16 × EM / (EM + 2000) and the reaction bonus, and cuts it by resistance", () => {
    expect.hasAssertions();

    const damage = getTransformativeDamage(
      TransformativeReactionType.Overloaded,
      90,
      100,
      0.1,
      characterLevelMultiplierMap,
      0.4,
    );

    expect(damage).toBeCloseTo(overloadedDamage * (1 + (16 * 100) / 2100 + 0.4) * 0.9, 1);
  });
});

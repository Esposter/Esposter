import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { RegionId } from "#src/models/shared/RegionId";
import { GradeId } from "#src/models/world/GradeId";
import { readRegionGrades } from "#src/services/world/readRegionGrades";
import { GRADE_SIZE } from "genshin-engine";
import { describe, expect, test } from "vitest";

describe(readRegionGrades, () => {
  test("reads the grades a region's subareas are shown through", async () => {
    expect.hasAssertions();

    const gradeLutMap = await readRegionGrades(GAME_DATA_LOCAL_BASE_URL, RegionId.Snezhnaya);

    expect([...gradeLutMap.keys()]).toStrictEqual([GradeId.SnezhnogradStreets]);
    expect(gradeLutMap.get(GradeId.SnezhnogradStreets)).toHaveLength(4 * GRADE_SIZE ** 3);
  });

  test("reads none for a region whose grade is ours", async () => {
    expect.hasAssertions();

    await expect(readRegionGrades(GAME_DATA_LOCAL_BASE_URL, RegionId.Mondstadt)).resolves.toStrictEqual(new Map());
  });
});

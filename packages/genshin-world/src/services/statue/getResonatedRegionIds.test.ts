import { RegionId } from "#src/models/shared/RegionId";
import { getResonatedRegionIds } from "#src/services/statue/getResonatedRegionIds";
import { describe, expect, test } from "vitest";

describe(getResonatedRegionIds, () => {
  test("the regions resonated with are those whose statues are unlocked", () => {
    expect.hasAssertions();

    expect(getResonatedRegionIds(new Set(["-1", "mondstadt-seven-statue-4"]))).toStrictEqual([RegionId.Mondstadt]);
  });
});

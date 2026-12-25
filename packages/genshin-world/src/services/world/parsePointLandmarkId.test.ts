import { RegionId, RegionIds } from "#src/models/shared/RegionId";
import { LandmarkKind } from "#src/models/world/LandmarkKind";
import { parsePointLandmarkId } from "#src/services/world/parsePointLandmarkId";
import { toPointLandmarkId } from "#src/services/world/toPointLandmarkId";
import { describe, expect, test } from "vitest";

describe(parsePointLandmarkId, () => {
  test("a statue's region and point are read from its id", () => {
    expect.hasAssertions();

    expect(parsePointLandmarkId("liyue-seven-statue-1")).toStrictEqual({
      kind: LandmarkKind.StatueOfTheSeven,
      pointId: 1,
      regionId: RegionId.Liyue,
    });
  });

  test("every region's landmarks of every kind are read back as they were named", () => {
    expect.hasAssertions();

    const names = [...RegionIds].flatMap((regionId) =>
      ([LandmarkKind.StatueOfTheNewMoon, LandmarkKind.StatueOfTheSeven, LandmarkKind.TeleportWaypoint] as const).map(
        (kind) => ({ kind, pointId: 0, regionId }),
      ),
    );

    expect(names.map((name) => parsePointLandmarkId(toPointLandmarkId(name)))).toStrictEqual(names);
  });

  test("a landmark at no transport point says nothing", () => {
    expect.hasAssertions();

    expect(parsePointLandmarkId("domain-entrance-1")).toBeUndefined();
  });
});

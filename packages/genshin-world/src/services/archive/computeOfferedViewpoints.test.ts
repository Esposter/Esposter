import type { ArchiveViewpoint } from "#src/models/archive/ArchiveViewpoint";

import { computeOfferedViewpoints } from "#src/services/archive/computeOfferedViewpoints";
import { TEST_VIEWPOINT } from "#src/services/archive/constants.test";
import { describe, expect, test } from "vitest";

describe(computeOfferedViewpoints, () => {
  // A made-up viewpoint with a made-up id, so the test reads no game data
  const UNPLACED_VIEWPOINT: ArchiveViewpoint = {
    configId: 90_012,
    groupId: TEST_VIEWPOINT.groupId,
    id: 90_022,
    nameTextId: "90032",
  };

  test("a viewpoint with no known place is not offered", () => {
    expect.hasAssertions();

    expect(computeOfferedViewpoints([TEST_VIEWPOINT, UNPLACED_VIEWPOINT], new Set([TEST_VIEWPOINT.id]))).toStrictEqual([
      TEST_VIEWPOINT,
    ]);
  });
});

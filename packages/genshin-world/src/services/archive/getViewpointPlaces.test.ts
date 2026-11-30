import type { ArchiveViewpoint } from "#src/models/archive/ArchiveViewpoint";
import type { SceneGroups } from "#src/models/sceneGroup/SceneGroups";

import { SceneGroupMemberKind } from "#src/models/sceneGroup/SceneGroupMemberKind";
import { SceneGroupSource } from "#src/models/sceneGroup/SceneGroupSource";
import { TEST_PLACE, TEST_VIEWPOINT } from "#src/services/archive/constants.test";
import { getViewpointPlaces } from "#src/services/archive/getViewpointPlaces";
import { describe, expect, test } from "vitest";

describe(getViewpointPlaces, () => {
  // Made-up ids, so the test reads no game data
  const GROUP_ID = TEST_VIEWPOINT.groupId;
  const UNPLACED_VIEWPOINT: ArchiveViewpoint = { configId: 90_012, groupId: GROUP_ID, id: 90_022, nameTextId: "90032" };
  const sceneGroups: SceneGroups = {
    buildings: {},
    groups: {
      [GROUP_ID]: [
        {
          configId: TEST_VIEWPOINT.configId,
          kind: SceneGroupMemberKind.Gadget,
          objectId: 70_001,
          place: TEST_PLACE,
          source: SceneGroupSource.ViewCodex,
        },
        {
          configId: UNPLACED_VIEWPOINT.configId,
          kind: SceneGroupMemberKind.Gadget,
          objectId: 70_002,
          source: SceneGroupSource.ViewCodex,
        },
      ],
    },
  };

  test("a viewpoint is placed at the point its scene group record gives", () => {
    expect.hasAssertions();

    expect(getViewpointPlaces(sceneGroups, [TEST_VIEWPOINT, UNPLACED_VIEWPOINT])).toStrictEqual(
      new Map([[TEST_VIEWPOINT.id, TEST_PLACE]]),
    );
  });
});

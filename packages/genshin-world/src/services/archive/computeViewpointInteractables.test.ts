import { computeViewpointInteractables } from "#src/services/archive/computeViewpointInteractables";
import { TEST_PLACE, TEST_VIEWPOINT } from "#src/services/archive/constants.test";
import { getViewpointInteractableId } from "#src/services/archive/getViewpointInteractableId";
import { InteractionKind } from "genshin-interface";
import { describe, expect, test } from "vitest";

describe(computeViewpointInteractables, () => {
  // Made-up text, so the test reads no game data
  const GROUND_HEIGHT = 3;
  const getGroundHeight = () => GROUND_HEIGHT;
  const TEXT_MAP = { [TEST_VIEWPOINT.nameTextId]: "Viewpoint" };
  const placeMap = new Map([[TEST_VIEWPOINT.id, TEST_PLACE]]);

  test("an offered viewpoint is offered on the ground beneath its place", () => {
    expect.hasAssertions();

    expect(computeViewpointInteractables([TEST_VIEWPOINT], placeMap, TEXT_MAP, getGroundHeight)).toStrictEqual([
      {
        id: getViewpointInteractableId(TEST_VIEWPOINT.id),
        kind: InteractionKind.Activate,
        name: "Viewpoint",
        position: { x: 1, y: GROUND_HEIGHT, z: 2 },
      },
    ]);
  });
});

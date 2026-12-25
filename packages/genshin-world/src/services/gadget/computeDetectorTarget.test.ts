import type { PuzzlePlace } from "#src/models/puzzle/PuzzlePlace";

import { GadgetKind } from "#src/models/gadget/GadgetKind";
import { PuzzleKind } from "#src/models/puzzle/PuzzleKind";
import { RegionId } from "#src/models/shared/RegionId";
import { computeDetectorTarget } from "#src/services/gadget/computeDetectorTarget";
import {
  CHEST_PLACES,
  FARTHER_CHEST,
  INSIDE_CHEST,
  OPENED_CHEST,
  PLAYER_POSITION,
} from "#src/services/gadget/constants.test";
import { createGadgetRow } from "#src/services/gadget/createGadgetRow.test";
import { describe, expect, test } from "vitest";

describe(computeDetectorTarget, () => {
  const nearest: PuzzlePlace = { id: "a", kind: PuzzleKind.Seelie, position: { x: 10, z: 10 } };
  const farther: PuzzlePlace = { id: "b", kind: PuzzleKind.Seelie, position: { x: 50, z: 50 } };
  const settled: PuzzlePlace = { id: "c", kind: PuzzleKind.Seelie, position: { x: 1, z: 1 } };
  const puzzlePlaces = [nearest, farther, settled];

  test("a compass points to the nearest box in its city", () => {
    expect.hasAssertions();

    const compass = createGadgetRow({ region: RegionId.Mondstadt });

    expect(
      computeDetectorTarget(compass, {
        chestPlaces: CHEST_PLACES,
        openedChestIds: new Set([OPENED_CHEST.id]),
        position: PLAYER_POSITION,
        puzzlePlaces: [],
        settledSeelieIds: new Set(),
      }),
    ).toBe(INSIDE_CHEST);
    expect(
      computeDetectorTarget(compass, {
        chestPlaces: CHEST_PLACES,
        openedChestIds: new Set([INSIDE_CHEST.id, OPENED_CHEST.id]),
        position: PLAYER_POSITION,
        puzzlePlaces: [],
        settledSeelieIds: new Set(),
      }),
    ).toBe(FARTHER_CHEST);
  });

  test("a Seelie detector points to the nearest crystal in its region", () => {
    expect.hasAssertions();

    const seelieDetector = createGadgetRow({ region: "" });

    expect(
      computeDetectorTarget(seelieDetector, {
        chestPlaces: [],
        openedChestIds: new Set(),
        position: PLAYER_POSITION,
        puzzlePlaces,
        settledSeelieIds: new Set([settled.id]),
      }),
    ).toBe(nearest);
    expect(
      computeDetectorTarget(seelieDetector, {
        chestPlaces: [],
        openedChestIds: new Set(),
        position: PLAYER_POSITION,
        puzzlePlaces,
        settledSeelieIds: new Set([nearest.id, settled.id]),
      }),
    ).toBe(farther);
  });

  test("a gadget that is not a detector points to nothing, though it names a city", () => {
    expect.hasAssertions();

    const device = createGadgetRow({ kind: GadgetKind.Device, region: RegionId.Mondstadt });

    expect(
      computeDetectorTarget(device, {
        chestPlaces: CHEST_PLACES,
        openedChestIds: new Set(),
        position: PLAYER_POSITION,
        puzzlePlaces,
        settledSeelieIds: new Set(),
      }),
    ).toBeUndefined();
  });
});

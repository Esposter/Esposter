import { GadgetKind } from "#src/models/gadget/GadgetKind";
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
  test("a compass points to the nearest box in its city", () => {
    expect.hasAssertions();

    const compass = createGadgetRow({ region: "mondstadt" });

    expect(computeDetectorTarget(compass, CHEST_PLACES, new Set([OPENED_CHEST.id]), PLAYER_POSITION)).toBe(
      INSIDE_CHEST,
    );
    expect(
      computeDetectorTarget(compass, CHEST_PLACES, new Set([INSIDE_CHEST.id, OPENED_CHEST.id]), PLAYER_POSITION),
    ).toBe(FARTHER_CHEST);
  });

  test("a gadget that names no city, and a gadget that is not a detector, points to no box", () => {
    expect.hasAssertions();

    const seelieDetector = createGadgetRow({ region: "" });
    const device = createGadgetRow({ kind: GadgetKind.Device, region: " " });

    expect(computeDetectorTarget(seelieDetector, CHEST_PLACES, new Set(), PLAYER_POSITION)).toBeUndefined();
    expect(computeDetectorTarget(device, CHEST_PLACES, new Set(), PLAYER_POSITION)).toBeUndefined();
  });
});

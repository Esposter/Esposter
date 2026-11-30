import {
  CHEST_PLACES,
  FARTHER_CHEST,
  INSIDE_CHEST,
  OPENED_CHEST,
  PLAYER_POSITION,
} from "#src/services/gadget/constants.test";
import { findTreasureCompassTarget } from "#src/services/gadget/findTreasureCompassTarget";
import { describe, expect, test } from "vitest";

describe(findTreasureCompassTarget, () => {
  test("a compass points to the nearest box in its city", () => {
    expect.hasAssertions();

    expect(findTreasureCompassTarget(CHEST_PLACES, new Set([OPENED_CHEST.id]), PLAYER_POSITION)).toBe(INSIDE_CHEST);
    expect(findTreasureCompassTarget(CHEST_PLACES, new Set([INSIDE_CHEST.id, OPENED_CHEST.id]), PLAYER_POSITION)).toBe(
      FARTHER_CHEST,
    );
    expect(findTreasureCompassTarget(CHEST_PLACES, new Set(), PLAYER_POSITION)).toBe(OPENED_CHEST);
  });

  test("a compass points to nothing once every box in its city is opened", () => {
    expect.hasAssertions();

    expect(
      findTreasureCompassTarget(
        CHEST_PLACES,
        new Set([FARTHER_CHEST.id, INSIDE_CHEST.id, OPENED_CHEST.id]),
        PLAYER_POSITION,
      ),
    ).toBeUndefined();
  });
});

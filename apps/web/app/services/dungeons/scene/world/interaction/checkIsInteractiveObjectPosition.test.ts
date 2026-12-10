import type { InteractableDirectionMap } from "#src/models/dungeons/direction/InteractableDirectionMap";

import { checkIsInteractiveObjectPosition } from "#src/services/dungeons/scene/world/interaction/checkIsInteractiveObjectPosition";
import { Direction } from "grid-engine-headless";
import { describe, expect, test } from "vitest";

describe(checkIsInteractiveObjectPosition, () => {
  const playerPosition = { x: 0, y: 0 };
  const objectPosition = { x: 0, y: 1 };
  const diagonalObjectPosition = { x: -1, y: 1 };
  const interactableDirectionMap: InteractableDirectionMap = {
    [Direction.Down]: true,
    [Direction.Left]: false,
    [Direction.Right]: false,
    [Direction.Up]: false,
  };

  test("the object is interactive when the player faces it from an interactable direction", () => {
    expect.hasAssertions();

    expect(
      checkIsInteractiveObjectPosition(playerPosition, Direction.Down, objectPosition, interactableDirectionMap),
    ).toBe(true);
  });

  test("an object beside the facing tile is not interactive", () => {
    expect.hasAssertions();

    expect(
      checkIsInteractiveObjectPosition(
        playerPosition,
        Direction.Down,
        diagonalObjectPosition,
        interactableDirectionMap,
      ),
    ).toBe(false);
  });

  test("an object in front is not interactive from a direction the map does not allow", () => {
    expect.hasAssertions();

    expect(
      checkIsInteractiveObjectPosition(playerPosition, Direction.Left, { x: -1, y: 0 }, interactableDirectionMap),
    ).toBe(false);
  });

  test("a diagonal or standing player never interacts, even with an object in reach", () => {
    expect.hasAssertions();

    expect(
      checkIsInteractiveObjectPosition(
        playerPosition,
        Direction.DownLeft,
        diagonalObjectPosition,
        interactableDirectionMap,
      ),
    ).toBe(false);
    expect(
      checkIsInteractiveObjectPosition(playerPosition, Direction.None, playerPosition, interactableDirectionMap),
    ).toBe(false);
  });
});

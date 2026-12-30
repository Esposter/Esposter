import type { FishingPointPlace } from "#src/models/fishing/FishingPointPlace";

import { computeFishingInteractables } from "#src/services/fishing/computeFishingInteractables";
import { InteractionKind } from "genshin-interface";
import { GameTextKey } from "genshin-text";
import { describe, expect, test } from "vitest";

describe(computeFishingInteractables, () => {
  const gameText = { [GameTextKey.Fishing]: "Fishing" };
  const fishingPoint: FishingPointPlace = { id: "1", position: { x: 1, z: 2 } };

  test("fishing opens at a point once the Serenitea Pot is owned", () => {
    expect.hasAssertions();

    expect(computeFishingInteractables({ fishingPoints: [fishingPoint], gameText, isFishingOpen: true })).toStrictEqual(
      [{ id: "1", kind: InteractionKind.Use, name: "Fishing", position: fishingPoint.position }],
    );
  });

  test("fishing stays closed before the Serenitea Pot is owned", () => {
    expect.hasAssertions();

    expect(
      computeFishingInteractables({ fishingPoints: [fishingPoint], gameText, isFishingOpen: false }),
    ).toStrictEqual([]);
  });
});

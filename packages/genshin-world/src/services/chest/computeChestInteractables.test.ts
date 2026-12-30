import { ChestKind } from "#src/models/chest/ChestKind";
import { computeChestInteractables } from "#src/services/chest/computeChestInteractables";
import { CHEST_LOCK_REACH } from "#src/services/chest/constants";
import { InteractionKind } from "genshin-interface";
import { GameTextKey } from "genshin-text";
import { v7 } from "uuid";
import { describe, expect, test } from "vitest";

describe(computeChestInteractables, () => {
  const gameText = {
    [GameTextKey.Chest]: "Chest",
    [GameTextKey.CommonChest]: "Common Chest",
    [GameTextKey.Dig]: "Dig",
    [GameTextKey.ExquisiteChest]: "Exquisite Chest",
    [GameTextKey.LuxuriousChest]: "Luxurious Chest",
    [GameTextKey.PreciousChest]: "Precious Chest",
  };
  const position = { x: 1, z: 2 };
  const NO_IDS: ReadonlySet<string> = new Set();
  const CHEST_ID = v7();
  const OTHER_CHEST_ID = v7();

  test("offers each unopened chest of a rewarded kind, named by its kind", () => {
    expect.hasAssertions();

    expect(
      computeChestInteractables([{ id: CHEST_ID, kind: ChestKind.Common, position }], NO_IDS, NO_IDS, gameText),
    ).toStrictEqual([{ id: CHEST_ID, kind: InteractionKind.Open, name: "Common Chest", position }]);
  });

  test("offers an unopened Luxurious chest, named by its kind", () => {
    expect.hasAssertions();

    expect(
      computeChestInteractables([{ id: CHEST_ID, kind: ChestKind.Luxurious, position }], NO_IDS, NO_IDS, gameText),
    ).toStrictEqual([{ id: CHEST_ID, kind: InteractionKind.Open, name: "Luxurious Chest", position }]);
  });

  test("a buried chest offers Dig at its place", () => {
    expect.hasAssertions();

    expect(
      computeChestInteractables([{ id: CHEST_ID, kind: ChestKind.Buried, position }], NO_IDS, NO_IDS, gameText),
    ).toStrictEqual([{ id: CHEST_ID, kind: InteractionKind.Dig, name: "Dig", position }]);
  });

  test("a dug chest appears once dug", () => {
    expect.hasAssertions();

    expect(
      computeChestInteractables(
        [{ id: CHEST_ID, kind: ChestKind.Buried, position }],
        NO_IDS,
        new Set([CHEST_ID]),
        gameText,
      ),
    ).toStrictEqual([{ id: CHEST_ID, kind: InteractionKind.Open, name: "Chest", position }]);
  });

  test("leaves out an opened chest, and a sealed chest", () => {
    expect.hasAssertions();

    expect(
      computeChestInteractables(
        [
          { id: CHEST_ID, kind: ChestKind.Common, position },
          { id: OTHER_CHEST_ID, kind: ChestKind.Sealed, position },
        ],
        new Set([CHEST_ID]),
        NO_IDS,
        gameText,
      ),
    ).toStrictEqual([]);
  });

  const NEAR_POSITION = { x: position.x + CHEST_LOCK_REACH - 1, z: position.z };
  const FAR_POSITION = { x: position.x + CHEST_LOCK_REACH + 1, z: position.z };
  const chestPlaces = [{ id: CHEST_ID, kind: ChestKind.Common, position }];

  test("a chest stays locked while a camp within its reach stands", () => {
    expect.hasAssertions();

    expect(
      computeChestInteractables(chestPlaces, NO_IDS, NO_IDS, gameText, [{ isDone: false, positions: [NEAR_POSITION] }]),
    ).toStrictEqual([]);
  });

  test("a chest opens once the camp within its reach is cleared", () => {
    expect.hasAssertions();

    expect(
      computeChestInteractables(chestPlaces, NO_IDS, NO_IDS, gameText, [{ isDone: true, positions: [NEAR_POSITION] }]),
    ).toHaveLength(1);
  });

  test("a chest is offered while the camp standing is beyond its reach", () => {
    expect.hasAssertions();

    expect(
      computeChestInteractables(chestPlaces, NO_IDS, NO_IDS, gameText, [{ isDone: false, positions: [FAR_POSITION] }]),
    ).toHaveLength(1);
  });
});

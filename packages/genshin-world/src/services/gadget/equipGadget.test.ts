import { createGadgetRow } from "#src/services/gadget/createGadgetRow.test";
import { equipGadget } from "#src/services/gadget/equipGadget";
import { describe, expect, test } from "vitest";

describe(equipGadget, () => {
  const EQUIPABLE_GADGET_ID = 1001;

  const NOT_EQUIPABLE_GADGET_ID = 1002;

  const OTHER_GADGET_ID = 1003;

  test("an equipable gadget is equipped from its tab", () => {
    expect.hasAssertions();

    expect(
      equipGadget(
        { items: [], nextId: 0, quickSwapItemIds: [] },
        createGadgetRow({ id: EQUIPABLE_GADGET_ID, isEquipable: true }),
      ),
    ).toStrictEqual({ equippedGadgetItemId: EQUIPABLE_GADGET_ID, items: [], nextId: 0, quickSwapItemIds: [] });
  });

  test("a gadget the game does not mark equipable is refused", () => {
    expect.hasAssertions();

    const inventory = { equippedGadgetItemId: OTHER_GADGET_ID, items: [], nextId: 0, quickSwapItemIds: [] };

    expect(equipGadget(inventory, createGadgetRow({ id: NOT_EQUIPABLE_GADGET_ID, isEquipable: false }))).toStrictEqual({
      equippedGadgetItemId: OTHER_GADGET_ID,
      items: [],
      nextId: 0,
      quickSwapItemIds: [],
    });
  });
});

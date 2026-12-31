import { EYE_OF_PERCEPTION_ID, props } from "#src/components/Inventory/Screen/Index.fixture";
import InventoryScreen from "#src/components/Inventory/Screen/Index.vue";
import { DishTarget } from "#src/models/cooking/DishTarget";
import { createFoodDefinition } from "#src/services/cooking/createFoodDefinition.test";
import { DISH_ID } from "#src/services/inventory/constants.test";
import { createParty } from "#src/services/party/createParty";
import { getPartyMember } from "#src/services/party/getPartyMember";
import { ItemCategory } from "genshin-interface";
import { ENGLISH_GAME_TEXT, GameTextKey } from "genshin-text";
import { assert, describe, expect, test, vi } from "vitest";
import { render } from "vitest-browser-vue";
import { page } from "vitest/browser";

describe("inventoryScreen", () => {
  test("a revival item can target a fallen teammate without switching the active character", async () => {
    expect.hasAssertions();

    const fieldId = 10_001;
    const allyId = 10_002;
    const party = createParty([fieldId, allyId]);
    getPartyMember(party, allyId).healthShare = 0;
    const onUse = vi.fn<(entryId: number, amount: number, recipientId?: number) => void>();
    const item = { definition: createFoodDefinition(DISH_ID), id: 0, quantity: 1 };
    await render(InventoryScreen, {
      attrs: { onUse },
      props: {
        ...props,
        getCharacterName: (id: number) => (id === fieldId ? "Scout" : "Archer"),
        initialCategory: ItemCategory.Food,
        initialSelectedId: String(item.id),
        inventory: { ...props.inventory, items: [item], nextId: 1 },
        itemIdDishUseMap: new Map([[DISH_ID, { revive: { flat: 500 }, target: DishTarget.Selected }]]),
        party,
      },
    });
    const use = page.getByRole("button", { exact: true, name: ENGLISH_GAME_TEXT[GameTextKey.InventoryUse] });
    await expect.element(use).toBeDisabled();
    await expect.element(page.getByRole("option", { name: /Scout/u })).toBeDisabled();
    await page.getByRole("combobox").selectOptions(page.getByRole("option", { name: /Archer/u }));
    await use.click();

    expect(onUse).toHaveBeenCalledExactlyOnceWith(item.id, 1, allyId);
    await expect.element(use).toBeDisabled();
  });

  test("the weapons tab's count reads against the game's room for it", async () => {
    expect.hasAssertions();

    const { container } = await render(InventoryScreen, { props });

    expect(container.textContent).toContain("1347/2000");
  });

  test("a party-wide dish needs no individual choice", async () => {
    expect.hasAssertions();

    const onUse = vi.fn<(entryId: number, amount: number, recipientId?: number) => void>();
    const item = { definition: createFoodDefinition(DISH_ID), id: 0, quantity: 1 };
    await render(InventoryScreen, {
      attrs: { onUse },
      props: {
        ...props,
        initialCategory: ItemCategory.Food,
        inventory: { ...props.inventory, items: [item], nextId: 1 },
        itemIdDishUseMap: new Map([[DISH_ID, { heal: { flat: 100, healthShare: 0 }, target: DishTarget.Party }]]),
      },
    });
    await expect.element(page.getByRole("combobox")).not.toBeInTheDocument();
    await page.getByRole("button", { exact: true, name: ENGLISH_GAME_TEXT[GameTextKey.InventoryUse] }).click();

    expect(onUse).toHaveBeenCalledExactlyOnceWith(item.id, 1, undefined);
  });

  test("a tile shows its weapon's outline", async () => {
    expect.hasAssertions();

    const { container } = await render(InventoryScreen, { props });
    const paths = container.querySelectorAll('.cell[aria-pressed="true"] .art path');

    // The bag opens on the Eye of Perception
    expect(Array.from(paths, (path) => path.getAttribute("d"))).toStrictEqual(
      props.weaponIdArtMap.get(EYE_OF_PERCEPTION_ID)?.map(({ path }) => path),
    );
  });

  test("a tile without an outline keeps the bare face", async () => {
    expect.hasAssertions();

    const { container } = await render(InventoryScreen, { props });
    // The first tile stands under the recording's webcam, so the fixture gives it no weapon of the game's
    const bareTile = container.querySelector(".cell");
    assert.exists(bareTile);

    expect(bareTile.querySelector(".art")).toBeNull();
    expect(bareTile.querySelector(".stars")).toBeInTheDocument();
  });

  test("a weapon's Details opens its page", async () => {
    expect.hasAssertions();

    const onDetails = vi.fn<(entryId: string) => void>();
    await render(InventoryScreen, { attrs: { onDetails }, props });
    await page.getByRole("button", { exact: true, name: ENGLISH_GAME_TEXT[GameTextKey.BagDetails] }).click();

    expect(onDetails).toHaveBeenCalledExactlyOnceWith(props.initialSelectedId);
  });
});

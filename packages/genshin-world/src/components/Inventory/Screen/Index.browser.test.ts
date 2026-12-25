import { EYE_OF_PERCEPTION_ID, props } from "#src/components/Inventory/Screen/Index.fixture";
import InventoryScreen from "#src/components/Inventory/Screen/Index.vue";
import { ENGLISH_GAME_TEXT, GameTextKey } from "genshin-text";
import { assert, describe, expect, test, vi } from "vitest";
import { render } from "vitest-browser-vue";
import { page } from "vitest/browser";

describe("inventoryScreen", () => {
  test("the weapons tab's count reads against the game's room for it", async () => {
    expect.hasAssertions();

    const { container } = await render(InventoryScreen, { props });

    expect(container.textContent).toContain("1347/2000");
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

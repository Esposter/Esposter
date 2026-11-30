import { props } from "#src/components/Inventory/Screen/Index.fixture";
import InventoryScreen from "#src/components/Inventory/Screen/Index.vue";
import { describe, expect, test } from "vitest";
import { render } from "vitest-browser-vue";

describe("inventoryScreen", () => {
  test("the weapons tab's count reads against the game's room for it", async () => {
    expect.hasAssertions();

    const { container } = await render(InventoryScreen, { props });

    expect(container.textContent).toContain("1347/2000");
  });
});

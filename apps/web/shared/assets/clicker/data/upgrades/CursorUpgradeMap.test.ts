import { expectSortedByPrice } from "#shared/assets/clicker/data/expectSortedByPrice.test";
import { CURSOR_UPGRADE_ORDER, CursorUpgradeMap } from "#shared/assets/clicker/data/upgrades/CursorUpgradeMap";
import { describe, expect, test } from "vitest";

describe("cursorUpgradeMap", () => {
  test("is sorted by price", () => {
    expect.hasAssertions();

    const prices = CURSOR_UPGRADE_ORDER.map((upgradeId) => CursorUpgradeMap[upgradeId].price);

    expectSortedByPrice(prices);
  });
});

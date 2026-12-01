import { expectSortedByPrice } from "#shared/assets/clicker/data/expectSortedByPrice.test";
import { GRANDMA_UPGRADE_ORDER, GrandmaUpgradeMap } from "#shared/assets/clicker/data/upgrades/GrandmaUpgradeMap";
import { describe, expect, test } from "vitest";

describe("grandmaUpgradeMap", () => {
  test("is sorted by price", () => {
    expect.hasAssertions();

    const prices = GRANDMA_UPGRADE_ORDER.map((upgradeId) => GrandmaUpgradeMap[upgradeId].price);

    expectSortedByPrice(prices);
  });
});

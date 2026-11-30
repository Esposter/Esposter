import { checkIsVendorShopOpen } from "#src/services/shop/checkIsVendorShopOpen";
import { MONDSTADT_GENERAL_GOODS_SHOP_ID, MONDSTADT_SOUVENIR_SHOP_ID } from "#src/services/shop/constants";
import { createOfferingLevels } from "#src/services/shop/createOfferingLevels.test";
import { describe, expect, test } from "vitest";

describe(checkIsVendorShopOpen, () => {
  const levels = createOfferingLevels([1, 2]);

  test("a Souvenir Shop of Mondstadt stays closed until the Frostbearing Tree is at its last level", () => {
    expect.hasAssertions();
    expect(checkIsVendorShopOpen(MONDSTADT_SOUVENIR_SHOP_ID, 1, levels)).toBe(false);
    expect(checkIsVendorShopOpen(MONDSTADT_SOUVENIR_SHOP_ID, 2, levels)).toBe(true);
  });

  test("a vendor's shop other than a Souvenir Shop is open whatever its region's offering", () => {
    expect.hasAssertions();
    expect(checkIsVendorShopOpen(MONDSTADT_GENERAL_GOODS_SHOP_ID, 0, [])).toBe(true);
  });
});

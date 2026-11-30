import { checkIsSouvenirShopOpen } from "#src/services/shop/checkIsSouvenirShopOpen";
import { createOfferingLevels } from "#src/services/shop/createOfferingLevels.test";
import { describe, expect, test } from "vitest";

describe(checkIsSouvenirShopOpen, () => {
  const levels = createOfferingLevels([1, 2, 3]);

  test("a Souvenir Shop stays closed until its offering is at its last level", () => {
    expect.hasAssertions();
    expect(checkIsSouvenirShopOpen(2, levels)).toBe(false);
    expect(checkIsSouvenirShopOpen(3, levels)).toBe(true);
  });

  test("a Souvenir Shop stays closed while the game's table holds no levels", () => {
    expect.hasAssertions();
    expect(checkIsSouvenirShopOpen(3, [])).toBe(false);
  });
});

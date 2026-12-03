import { items } from "#shared/assets/dungeons/data/items";
import { ItemEffectType } from "#shared/models/dungeons/item/ItemEffectType";
import { CaptureItemFileKeyMap } from "#src/services/dungeons/item/CaptureItemFileKeyMap";
import { describe, expect, test } from "vitest";

describe("captureItemFileKeyMap", () => {
  test("every capture item has the texture it throws", () => {
    expect.hasAssertions();

    const captureItemIds = items.filter(({ effect }) => effect.type === ItemEffectType.Capture).map(({ id }) => id);

    expect(Object.keys(CaptureItemFileKeyMap).toSorted()).toStrictEqual(captureItemIds.toSorted());
  });
});

import type { PaimonsBargainsGood, PaimonsBargainsPrice } from "#src/models/shop/PaimonsBargainsRotation";

export const toGood = (goodsId: number, price: PaimonsBargainsPrice, itemId: number): PaimonsBargainsGood => ({
  buyLimit: price.buyLimit,
  costs: price.costs,
  goodsId,
  itemCount: 1,
  itemId,
  refresh: price.refresh,
});

import type { PaimonsBargainsGood, PaimonsBargainsRotation } from "#src/models/shop/PaimonsBargainsRotation";

import { getPaimonsBargainsOffer } from "#src/services/shop/getPaimonsBargainsOffer";
import { toGood } from "#src/services/shop/toGood";
import { takeOne } from "@esposter/shared";

// The goods Paimon's Bargains offers in the game-time month `now` falls in: each character of the month's pair as the
// Good of its slot in the pair, and each weapon of the month's set as the good of its slot in the set, all at the price
// Their rotation gives
export const getPaimonsBargainsGoods = (
  rotation: PaimonsBargainsRotation,
  now: Temporal.Instant,
): { characterGoods: PaimonsBargainsGood[]; weaponGoods: PaimonsBargainsGood[] } => {
  const { characterIds, weaponIds } = getPaimonsBargainsOffer(rotation, now);
  return {
    characterGoods: characterIds.map((characterId, slot) =>
      toGood(takeOne(rotation.characterGoodIds, slot), rotation.characterPrice, characterId),
    ),
    weaponGoods: weaponIds.map((weaponId, slot) =>
      toGood(takeOne(rotation.weaponGoodIds, slot), rotation.weaponPrice, weaponId),
    ),
  };
};

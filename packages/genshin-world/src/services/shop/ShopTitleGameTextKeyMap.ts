import {
  INAZUMA_GENERAL_GOODS_SHOP_ID,
  LIYUE_GENERAL_GOODS_SHOP_ID,
  MONDSTADT_GENERAL_GOODS_SHOP_ID,
} from "#src/services/shop/constants";
import { GameTextKey } from "genshin-text";

// The title a shop's screen names it by, for the shops whose title is not the Shop's own.
// Each General Goods shop is titled General Goods, whatever type the shop table gives it (see the shops page's Open).
export const ShopTitleGameTextKeyMap: ReadonlyMap<number, GameTextKey> = new Map([
  [INAZUMA_GENERAL_GOODS_SHOP_ID, GameTextKey.ShopGeneralGoods],
  [LIYUE_GENERAL_GOODS_SHOP_ID, GameTextKey.ShopGeneralGoods],
  [MONDSTADT_GENERAL_GOODS_SHOP_ID, GameTextKey.ShopGeneralGoods],
]);

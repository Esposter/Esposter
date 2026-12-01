import type { GameDataKey } from "#src/generated/gameDataKeys";

import { Currency } from "#src/models/inventory/Currency";
import { GameTextKey } from "genshin-text";

// The moment a good that never refreshes counts its purchases from, before any of them
export const SHOP_NEVER_REFRESHED_AT = Temporal.Instant.fromEpochMilliseconds(0);
// How many pairs of characters Paimon's Bargains' rotation holds, and the offset that puts January on the fourth of
// Them
export const PAIMON_BARGAINS_PAIR_COUNT = 6;
export const PAIMON_BARGAINS_PAIR_OFFSET = 2;
// The three General Goods shops, by the ids their goods are read under: Mondstadt's grocery, which the shop table types
// As an activity shop (see the shops page's Open), and Liyue's and Inazuma's, which the table types as groceries
export const MONDSTADT_GENERAL_GOODS_SHOP_ID = 1004;
export const LIYUE_GENERAL_GOODS_SHOP_ID = 1008;
export const INAZUMA_GENERAL_GOODS_SHOP_ID = 1056;
// Marjorie's shop, the Mondstadt Souvenir Shop, which the Frostbearing Tree's last level opens
export const MONDSTADT_SOUVENIR_SHOP_ID = 1002;
// Brook's and Draff's shops, the two city vendors the wiki gives by day only, from six in the morning until seven at
// Night
export const BROOK_SHOP_ID = 1015;
export const DRAFF_SHOP_ID = 1017;
export const DAY_VENDOR_SHOP_IDS: readonly number[] = [BROOK_SHOP_ID, DRAFF_SHOP_ID];
// The shop Paimon's Bargains sells its Fates from, by the shop's id, which its screen reads the Fates of
export const PAIMON_BARGAINS_SHOP_ID = 1001;
// The Lucky Coin, which the Card Shop prices its cards in and the card game's weekly rewards pay
export const GCG_LUCKY_COIN_ITEM_ID = 107_021;
// Paimon's Bargains' tabs in the order the screen shows them, each by its id, the currency its goods are bought with
// And the key of its name. The Primogem tab's Fates are the inventory's, which the slice does not hold, so that tab is
// Empty for now
export const PAIMON_BARGAINS_TABS: readonly { currency: Currency; id: number; nameKey: GameTextKey }[] = [
  { currency: Currency.MasterlessStarglitter, id: 1, nameKey: GameTextKey.StarglitterExchange },
  { currency: Currency.MasterlessStardust, id: 2, nameKey: GameTextKey.StardustExchange },
  { currency: Currency.Primogem, id: 3, nameKey: GameTextKey.PurchaseWithPrimogems },
];
// The Realm Depot, Tubby's shop, which the realm's depot sells its goods from, by the shop's id
export const REALM_DEPOT_SHOP_ID = 1048;
// The keys of the Realm Depot's goods, one for each of its tabs, in the tabs' order
export const REALM_DEPOT_GOODS_KEYS: readonly Extract<GameDataKey, `shops/${string}`>[] = [
  "shops/realmDepotTreasures",
  "shops/realmDepotFurnishings",
  "shops/realmDepotBlueprints",
  "shops/realmDepotRiches",
  "shops/realmDepotCreatures",
  "shops/realmDepotWood",
];
// The city vendors' shops by the shop's id, which the vendor NPC map and the goods keys below both read
export const GOOD_HUNTER_SHOP_ID = 1005;
export const FLORA_SHOP_ID = 1011;
export const CHARLES_SHOP_ID = 1012;
export const SHILIU_SHOP_ID = 1013;
export const SCHULZ_SHOP_ID = 1014;
export const CHLORIS_SHOP_ID = 1018;
export const MONDSTADT_FISHING_SHOP_ID = 1064;
export const LIYUE_FISHING_SHOP_ID = 1065;
export const INAZUMA_FISHING_SHOP_ID = 1066;
export const SUMERU_FISHING_SHOP_ID = 1071;
export const FONTAINE_FISHING_SHOP_ID = 1090;
export const NATLAN_FISHING_SHOP_ID = 1122;
export const NOD_KRAI_FISHING_SHOP_ID = 1137;
export const SNEZHNAYA_FISHING_SHOP_ID = 1156;
// The shops a city vendor sells from, by the shop's id, each with the keys of the shops dataset its goods are published
// In, read in the keys' order and joined into one list, which a shop whose goods are split across keys needs
export const SHOP_GOODS_KEYS: readonly (readonly [number, readonly Extract<GameDataKey, `shops/${string}`>[]])[] = [
  [PAIMON_BARGAINS_SHOP_ID, ["shops/paimonsBargains"]],
  [MONDSTADT_SOUVENIR_SHOP_ID, ["shops/souvenirMondstadt"]],
  [MONDSTADT_GENERAL_GOODS_SHOP_ID, ["shops/mondstadtGeneralGoods"]],
  [GOOD_HUNTER_SHOP_ID, ["shops/goodHunter"]],
  [FLORA_SHOP_ID, ["shops/mondstadtFlora"]],
  [CHARLES_SHOP_ID, ["shops/mondstadtCharles"]],
  [SHILIU_SHOP_ID, ["shops/mondstadtShiliu"]],
  [SCHULZ_SHOP_ID, ["shops/mondstadtSchulz"]],
  [BROOK_SHOP_ID, ["shops/mondstadtBrook"]],
  [DRAFF_SHOP_ID, ["shops/mondstadtDraff"]],
  [CHLORIS_SHOP_ID, ["shops/mondstadtChloris"]],
  [MONDSTADT_FISHING_SHOP_ID, ["shops/mondstadtFishing"]],
  [LIYUE_FISHING_SHOP_ID, ["shops/liyueFishing"]],
  [INAZUMA_FISHING_SHOP_ID, ["shops/inazumaFishing"]],
  [SUMERU_FISHING_SHOP_ID, ["shops/sumeruFishing"]],
  [FONTAINE_FISHING_SHOP_ID, ["shops/fontaineFishing"]],
  [NATLAN_FISHING_SHOP_ID, ["shops/natlanFishing"]],
  [NOD_KRAI_FISHING_SHOP_ID, ["shops/nodKraiFishing"]],
  [SNEZHNAYA_FISHING_SHOP_ID, ["shops/snezhnayaFishing"]],
  [REALM_DEPOT_SHOP_ID, REALM_DEPOT_GOODS_KEYS],
];

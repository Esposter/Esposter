import {
  BROOK_SHOP_ID,
  CHARLES_SHOP_ID,
  CHLORIS_SHOP_ID,
  DRAFF_SHOP_ID,
  FLORA_SHOP_ID,
  FONTAINE_FISHING_SHOP_ID,
  GOOD_HUNTER_SHOP_ID,
  INAZUMA_FISHING_SHOP_ID,
  LIYUE_FISHING_SHOP_ID,
  MONDSTADT_FISHING_SHOP_ID,
  MONDSTADT_GENERAL_GOODS_SHOP_ID,
  MONDSTADT_SOUVENIR_SHOP_ID,
  NATLAN_FISHING_SHOP_ID,
  NOD_KRAI_FISHING_SHOP_ID,
  REALM_DEPOT_SHOP_ID,
  SCHULZ_SHOP_ID,
  SHILIU_SHOP_ID,
  SNEZHNAYA_FISHING_SHOP_ID,
  SUMERU_FISHING_SHOP_ID,
} from "#src/services/shop/constants";

// Each city vendor's shop by the vendor's NPC id, as the resident's id names it, from the wiki's vendor pages.
// Region by region, Mondstadt comes first, then each Fishing Association's shop.
// Each shop is matched to its member by the stock the wiki lists for them.
// The dump links no NPC to a shop, so each entry is provisional.
// They wait on the roadmap's References sought list, under Shops, for the vendor shop clip that confirms them.
export const VendorShopIdMap: Partial<Record<string, number>> = {
  // Sara, the waitress at Good Hunter in Mondstadt, on the Good Hunter shop
  "1419": GOOD_HUNTER_SHOP_ID,
  // Blanche, the Mondstadt general goods vendor, on the grocery's shop
  "1423": MONDSTADT_GENERAL_GOODS_SHOP_ID,
  // Flora, Mondstadt, on the Flora shop
  "1425": FLORA_SHOP_ID,
  // Marjorie, who runs With Wind Comes Glory as the Souvenir Shop that trades Anemo Sigils
  "1435": MONDSTADT_SOUVENIR_SHOP_ID,
  // Charles, Mondstadt, on the Charles shop
  "1465": CHARLES_SHOP_ID,
  // Draff, Mondstadt, on the Draff shop
  "1537": DRAFF_SHOP_ID,
  // Brook, Mondstadt, on the Brook shop
  "1541": BROOK_SHOP_ID,
  // Schulz, Mondstadt, on the Schulz shop
  "1638": SCHULZ_SHOP_ID,
  // Shiliu, Mondstadt, on the Shiliu shop
  "1640": SHILIU_SHOP_ID,
  // Chloris, Mondstadt, on the Chloris shop
  "1657": CHLORIS_SHOP_ID,
  // Nantuck, Mondstadt's Fishing Association, on the Mondstadt fishing shop
  "1673": MONDSTADT_FISHING_SHOP_ID,
  // Jiawei, Liyue's Fishing Association, on the Liyue fishing shop
  "2615": LIYUE_FISHING_SHOP_ID,
  // Kujirai Momiji, Inazuma's Fishing Association, on the Inazuma fishing shop
  "3200": INAZUMA_FISHING_SHOP_ID,
  // Loumelat, Sumeru's Fishing Association, on the Sumeru fishing shop
  "4176": SUMERU_FISHING_SHOP_ID,
  // Delaroche, Fontaine's Fishing Association, on the Fontaine fishing shop
  "5073": FONTAINE_FISHING_SHOP_ID,
  // Oroluk, Natlan's Fishing Association, on the Natlan fishing shop
  "6340": NATLAN_FISHING_SHOP_ID,
  // Hedvika, Nod-Krai's Fishing Association, on the Nod-Krai fishing shop
  "7086": NOD_KRAI_FISHING_SHOP_ID,
  // Zherebtsov, Snezhnaya's Fishing Association, on the Snezhnaya fishing shop
  "7418": SNEZHNAYA_FISHING_SHOP_ID,
  // Tubby, the Serenitea Pot's steward, on the Realm Depot: the dump's one NPC row named Tubby.
  // Its shop type is the depot, reached through him in the realm, not built yet, so this entry is provisional.
  "13276": REALM_DEPOT_SHOP_ID,
};

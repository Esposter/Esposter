// One row of the game's reliquary offer table: the set it is an offer for, linked by its param under an obfuscated key
// The dump renamed at 7.1 and again at 7.2, and it lists the five-star pieces as per-slot pairs under further
// Obfuscated keys. The pairs are read by their shape and not by their key, so a further rename does not break the read
export interface ExcelReliquaryOfferPurchaseRow {
  [key: string]: unknown;
  id: number;
  LGEAPBPMCHD: number;
}

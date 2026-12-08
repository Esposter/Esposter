// The fields read off one row of the game's furnishing table: the furnishing's item id, the load it takes up in its
// Area, the first copy's `cost` and each further copy's `discountCost`, and its special type, which names a fish or a
// Pond. A row with no `cost` (a mansion's structure, a virtual furnishing) holds no load in the table, so it is left
// Out of the record, while a fish is written with a zero load
export interface ExcelHomeWorldFurnitureRow {
  cost?: number;
  discountCost?: number;
  id: number;
  specialFurnitureType?: string;
}

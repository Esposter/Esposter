// The regions of the open world, the one set every table with a row for each region is keyed by, so a region added here
// Fails the typecheck until each of them has its row. A region a table has nothing for says so in its row
export const RegionId = {
  Fontaine: "fontaine",
  Inazuma: "inazuma",
  Liyue: "liyue",
  Mondstadt: "mondstadt",
  Natlan: "natlan",
  NodKrai: "nod-krai",
  Snezhnaya: "snezhnaya",
  Sumeru: "sumeru",
} as const;
export type RegionId = (typeof RegionId)[keyof typeof RegionId];

export const RegionIds: ReadonlySet<RegionId> = new Set(Object.values(RegionId));

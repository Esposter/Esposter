// The maps the game draws on their own, each a world of its own terrain, sky and water entered at its gates, beside
// The surface, which caves the surface map shows are part of
export const WorldLayer = {
  AncientSacredMountain: "AncientSacredMountain",
  Enkanomiya: "Enkanomiya",
  FrostMoon: "FrostMoon",
  SeaOfBygoneEras: "SeaOfBygoneEras",
  Surface: "Surface",
  UndergroundMines: "UndergroundMines",
} as const;
export type WorldLayer = (typeof WorldLayer)[keyof typeof WorldLayer];

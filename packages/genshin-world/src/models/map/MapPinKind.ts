// The icons a player's pin takes, as the game offers them
export const MapPinKind = {
  Collect: "Collect",
  Fishing: "Fishing",
  Hunting: "Hunting",
  Mineral: "Mineral",
  Monster: "Monster",
  Quest: "Quest",
  Star: "Star",
} as const;
export type MapPinKind = (typeof MapPinKind)[keyof typeof MapPinKind];

export const MapPinKinds: readonly MapPinKind[] = Object.values(MapPinKind);

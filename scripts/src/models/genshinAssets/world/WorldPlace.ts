import type { PlacementValues } from "#src/models/genshinAssets/world/PlacementValues";

// Where the world sets something down, in the game's own left-handed axes: a position, a rotation as a quaternion and a
// Scale, as a root's own transform holds them, with what it sets over its materials where it sets any
export interface WorldPlace {
  position: [number, number, number];
  rotation: [number, number, number, number];
  scale: [number, number, number];
  values?: PlacementValues[] | undefined;
}

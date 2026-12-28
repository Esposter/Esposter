// Where the world sets something down, in the game's own left-handed axes: a position, a rotation as a quaternion and a
// Scale, as a root's own transform holds them
export interface WorldPlace {
  position: [number, number, number];
  rotation: [number, number, number, number];
  scale: [number, number, number];
}

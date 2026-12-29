// A plane a lamp's light stops at, eased: a place's `x`, `y` and `z` by the plane's own and `offset` added is nought
// Where none of the light passes and one where all of it does
export interface LampEdge {
  offset: number;
  x: number;
  y: number;
  z: number;
}

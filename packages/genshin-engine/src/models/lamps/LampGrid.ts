// The light lamps throw round them, in cells of `LAMP_CELL_SIZE` metres: how many cells there are along each axis,
// Where the middle of the first stands, and each cell's light, red, green, blue and an unused fourth, along x, y and
// Then z
export interface LampGrid {
  data: Float32Array;
  origin: [x: number, y: number, z: number];
  size: [x: number, y: number, z: number];
}

// Which lamps light each part of a region, in cubes of `LAMP_CELL_SIZE` metres: where the first cube's lowest corner
// Stands, how many there are along x, y and z, and one list of numbers. It opens with where each cube's own lamps start
// In it, x running fastest and then y, and where the last cube's end, and the lamps' indices follow, cube by cube
export interface LampCells {
  counts: [x: number, y: number, z: number];
  entries: Float32Array<ArrayBuffer>;
  origin: [x: number, y: number, z: number];
}

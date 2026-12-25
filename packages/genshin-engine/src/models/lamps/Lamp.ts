// A lamp as far as what stands round it is lit by it: the light it gives off over its whole surface, in linear light
// Times square metres, and where it stands
export interface Lamp {
  flux: readonly [red: number, green: number, blue: number];
  position: readonly [x: number, y: number, z: number];
}

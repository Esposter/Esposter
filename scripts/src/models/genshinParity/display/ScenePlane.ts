// One channel of a frame in scene colour, or a share a pixel, a value a pixel in rows
export interface ScenePlane {
  data: Float32Array;
  height: number;
  width: number;
}

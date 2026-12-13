// What the stats overlay shows: the median and longest frame times over the last frames, in milliseconds, and the draw
// Calls and triangles of the last frame drawn
export interface DevFrameStats {
  drawCalls: number;
  frameMilliseconds: number;
  maxFrameMilliseconds: number;
  triangles: number;
}

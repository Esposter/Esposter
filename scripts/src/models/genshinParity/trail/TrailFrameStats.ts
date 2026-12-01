// One frame of a strike's region as the trail reads it: the trail pixels it holds, the length of each run of them along
// A row, and the RGB sum of them, which the trail's colour is their mean of
export interface TrailFrameStats {
  area: number;
  runs: number[];
  seconds: number;
  sum: [number, number, number];
}

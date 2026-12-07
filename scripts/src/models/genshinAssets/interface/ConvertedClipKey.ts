// One key of a converted curve: its time in the clip, and its value, a vector's components in the order x, y, z and w,
// or a float's single value
export interface ConvertedClipKey {
  time: number;
  values: number[];
}

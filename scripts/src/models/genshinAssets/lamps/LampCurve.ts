// A curve a lamp's script holds: its keys, each a time with the strength there and the slope into it and out of it, and
// How many of the day's minutes or the eye's metres one unit of its time runs over
export interface LampCurve {
  keys: { inSlope: number; outSlope: number; time: number; value: number }[];
  span: number;
}

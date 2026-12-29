import type { Vector } from "#src/models/shared/Vector";

// A colour read up a loft's axis: its mean, and the line nearest it at the loft's foot and at its head
export interface AxisTrend {
  foot: Vector;
  head: Vector;
  mean: Vector;
}

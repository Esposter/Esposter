// One pass's GPU time, in the frame it was drawn
export interface PassSample {
  frame: number;
  label: string;
  // A lost query must reach the aggregation so the rest of the draw cannot pass for a complete frame.
  milliseconds?: number | undefined;
}

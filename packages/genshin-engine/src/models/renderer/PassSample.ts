// One pass's GPU time, in the frame it was drawn
export interface PassSample {
  frame: number;
  label: string;
  milliseconds: number;
}

import type { MeasuredBuild } from "#src/models/imageStudio/MeasuredBuild";

// One build a conversion makes: its weight width, the bytes its files take, and what it measured against the reference
export interface ConvertBuild extends MeasuredBuild {
  bits: number;
  bytes: number;
}

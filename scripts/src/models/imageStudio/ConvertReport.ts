import type { ConvertBuild } from "#src/models/imageStudio/ConvertBuild";
import type { MeasuredBuild } from "#src/models/imageStudio/MeasuredBuild";

// What a conversion reports: the licence the snapshot declares, what the fp32 exports measure against PyTorch, every
// Build it made, and the one it would publish, which is absent when no build measures under the bar
export interface ConvertReport {
  builds: ConvertBuild[];
  exported: MeasuredBuild;
  licence: string;
  selected?: ConvertBuild | undefined;
}

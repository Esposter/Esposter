import type { ConvertBuild } from "#src/models/imageStudio/ConvertBuild";

// What a conversion reports: the licence the snapshot declares, every build it made, and the one it would publish,
// Which is absent when no build measures under the bar
export interface ConvertReport {
  builds: ConvertBuild[];
  licence: string;
  selected?: ConvertBuild | undefined;
}

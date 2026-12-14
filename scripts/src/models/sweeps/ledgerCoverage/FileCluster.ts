// A run of neighbouring files read together, derived from the sorted tracked files each time a sample is drawn and
// Stored nowhere
export interface FileCluster {
  files: string[];
  // The files as a unit cell, each path in backticks, which is what a sample line and a trailer name
  unit: string;
}

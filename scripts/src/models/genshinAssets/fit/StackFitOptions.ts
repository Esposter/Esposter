// How finely a mesh's pieces are read as the statue kit's stacks: the distance off its surface that weighs as much as
// The normals' gate when candidates are scored, the most points a piece is fitted to and how many a square metre of it
// Earns, the points each surface is scored on, the share of the best score a simpler candidate may miss it by and the
// Height of a stack's sections, the lengths in metres
export interface StackFitOptions {
  bladeCounts: readonly number[];
  distance: number;
  sampleCount: number;
  sampleDensity: number;
  scoreSampleCount: number;
  scoreTolerance: number;
  sectionHeight: number;
}

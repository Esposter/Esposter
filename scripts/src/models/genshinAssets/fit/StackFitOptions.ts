// How finely a mesh's pieces are read as the statue kit's stacks: the distance off its surface that weighs as much as
// The normals' gate when candidates are scored, the points a piece is fitted to, the points each surface is scored on
// And the height of a stack's sections, the lengths in metres
export interface StackFitOptions {
  distance: number;
  sampleCount: number;
  scoreSampleCount: number;
  sectionHeight: number;
}

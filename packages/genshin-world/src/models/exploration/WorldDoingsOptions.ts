import type { PuzzlePlace } from "#src/models/puzzle/PuzzlePlace";

// What the doings are placed from that no store holds: the puzzles' monument and time trial marks, which the world's
// Puzzles place from its map
export interface WorldDoingsOptions {
  monumentPlaces: readonly PuzzlePlace[];
  timeTrialPlaces: readonly PuzzlePlace[];
}

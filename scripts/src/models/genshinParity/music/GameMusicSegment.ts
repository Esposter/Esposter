// The reference after the playlist's trims, with the source ids retained for the listening report
export interface GameMusicSegment {
  game: Float32Array;
  id: number;
  index: number;
  sourceIds: number[];
}

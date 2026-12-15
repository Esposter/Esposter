import type { MusicScore } from "#src/models/genshinParity/music/MusicScore";

export interface MusicComparison {
  control: MusicScore;
  duration: number;
  id: number;
  score: MusicScore;
  sourceIds: number[];
}

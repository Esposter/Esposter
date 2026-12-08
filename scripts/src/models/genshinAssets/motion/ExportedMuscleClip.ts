// An animation clip as `genshin:assets clips` writes it, as far as the muscle conversion reads it: each curve's type
// And its sampled values, in the order the curves are stored
export interface ExportedMuscleClip {
  curves: { samples: number[]; type: string }[];
  duration: number;
  name: string;
}

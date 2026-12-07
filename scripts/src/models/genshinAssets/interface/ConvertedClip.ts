import type { ConvertedClipCurve } from "#src/models/genshinAssets/interface/ConvertedClipCurve";

// An animation clip as AnimeStudio's Convert export writes it, with its ACL-compressed curves decoded: its name, which
// its JSON export names too, and its curves in the order the YAML lists them
export interface ConvertedClip {
  curves: ConvertedClipCurve[];
  name: string;
}

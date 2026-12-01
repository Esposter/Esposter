import type { LabelSimilarityResult } from "#src/models/genshinParity/witness/LabelSimilarityResult";
import type { Except } from "type-fest";

// The page's form of a label similarity result, each term map's floats as base64
export interface EncodedLabelSimilarityResult extends Except<LabelSimilarityResult, "termMaps"> {
  termMaps: { height: number; terms: string; width: number }[];
}

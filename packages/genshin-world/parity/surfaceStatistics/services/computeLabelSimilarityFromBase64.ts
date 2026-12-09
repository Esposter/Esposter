import type { LabelSimilarityInput } from "#parity/surfaceStatistics/models/LabelSimilarityInput";
import type { LabelSimilarityOutput } from "#parity/surfaceStatistics/models/LabelSimilarityOutput";
import type { Except } from "type-fest";

import { computeLabelSimilarity } from "#parity/surfaceStatistics/services/computeLabelSimilarity";
import { decodeBase64 } from "#parity/surfaceStatistics/services/decodeBase64";

// The host's form of the input: each float array's bytes as base64, beside the sizes and label count
interface EncodedLabelSimilarityInput extends Except<LabelSimilarityInput, "labels" | "reference" | "shot"> {
  labels: string;
  reference: string;
  shot: string;
}
// The host's form of the output: each term map's bytes as base64
interface EncodedLabelSimilarityOutput extends Except<LabelSimilarityOutput, "termMaps"> {
  termMaps: { height: number; terms: string; width: number }[];
}
// The label similarities read from base64 bytes, as the page's host hands them over, and its term maps returned the
// Same way
export const computeLabelSimilarityFromBase64 = async ({
  labels,
  reference,
  shot,
  ...rest
}: EncodedLabelSimilarityInput): Promise<EncodedLabelSimilarityOutput> => {
  const [labelBytes, referenceBytes, shotBytes] = await Promise.all([
    decodeBase64(labels),
    decodeBase64(reference),
    decodeBase64(shot),
  ]);
  const { labelSimilarities, termMaps } = await computeLabelSimilarity({
    ...rest,
    labels: new Float32Array(labelBytes),
    reference: new Float32Array(referenceBytes),
    shot: new Float32Array(shotBytes),
  });
  return {
    labelSimilarities,
    termMaps: termMaps.map(({ height, terms, width }) => ({
      height,
      terms: new Uint8Array(terms.buffer, terms.byteOffset, terms.byteLength).toBase64(),
      width,
    })),
  };
};

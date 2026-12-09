import type { SurfaceStatisticsInput } from "#parity/surfaceStatistics/models/SurfaceStatisticsInput";
import type { Except } from "type-fest";

import { computeSurfaceStatistics } from "#parity/surfaceStatistics/services/computeSurfaceStatistics";

// The host's form of the input: the values' and the mask's bytes, each base64, beside their sizes and sigmas
interface EncodedSurfaceStatisticsInput extends Except<SurfaceStatisticsInput, "mask" | "values"> {
  mask: string;
  values: string;
}
// The statistics read from base64 bytes, as the page's host hands them over
export const computeSurfaceStatisticsFromBase64 = ({
  mask,
  values,
  ...rest
}: EncodedSurfaceStatisticsInput): Promise<number[]> =>
  computeSurfaceStatistics({
    ...rest,
    mask: Uint8Array.fromBase64(mask),
    values: new Float32Array(Uint8Array.fromBase64(values).buffer),
  });

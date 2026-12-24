import { BYTE } from "#src/services/shared/constants";
import { toSrgb } from "#src/services/shared/toSrgb";
import { GENSHIN_BLOOM_THRESHOLD, toneMapGenshin } from "genshin-engine";

// The bloom's threshold as the display shows it: the tone curve takes a scene channel at the threshold to a linear one,
// Which the display encodes to sRGB. A reference channel over that shade is one the bloom's prefilter takes
const [thresholdLinear] = toneMapGenshin([GENSHIN_BLOOM_THRESHOLD, GENSHIN_BLOOM_THRESHOLD, GENSHIN_BLOOM_THRESHOLD]);
const BLOOM_THRESHOLD_SHADE = toSrgb(thresholdLinear) * BYTE;
// Whether any channel of a raw RGB shot's pixel is over the bloom's threshold, as the prefilter takes each channel
// Alone
export const checkIsAboveBloomThreshold = (frame: Buffer, pixel: number): boolean =>
  [0, 1, 2].some((channel) => (frame[pixel * 3 + channel] ?? 0) > BLOOM_THRESHOLD_SHADE);

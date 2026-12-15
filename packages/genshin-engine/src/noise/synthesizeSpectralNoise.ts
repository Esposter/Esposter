import type { SpectralNoiseProfile } from "#src/models/noise/SpectralNoiseProfile";

import { countUnder } from "#src/noise/countUnder";
import { getSpectralBin } from "#src/noise/getSpectralBin";
import { readQuantile } from "#src/noise/readQuantile";
import { transformFourierGrid } from "#src/noise/transformFourierGrid";
import { takeOne } from "#src/services/shared/takeOne";

// A texture synthesized from its statistics (`SpectralNoiseProfile`), a field a channel, row after row: at every
// Frequency a complex Gaussian drawn from the random stream given, part of an earlier channel's where the channel
// Follows one, scaled by its bin's amplitude and turned back by the inverse transform (`transformFourierGrid`), which
// Tiles at every edge; then, where the channel keeps its values' quantiles, each band of rows handed them by rank
export const synthesizeSpectralNoise = (
  { channels, height, width }: SpectralNoiseProfile,
  random: () => number,
): Float32Array[] => {
  const count = width * height;
  // Each frequency's bin, the same for every channel
  const bins = Array.from({ length: count }, (_bin, index) =>
    getSpectralBin(index % width, Math.floor(index / width), width, height),
  );
  const draws: { imaginary: Float64Array; real: Float64Array }[] = [];
  return channels.map(({ amplitudes, correlation, mean, quantiles }) => {
    const draw = { imaginary: new Float64Array(count), real: new Float64Array(count) };
    for (let index = 0; index < count; index++) {
      // Box–Muller, each part's variance a half so the draw's is one
      const radius = Math.sqrt(-Math.log(Math.max(random(), Number.MIN_VALUE)));
      const angle = 2 * Math.PI * random();
      draw.real[index] = radius * Math.cos(angle);
      draw.imaginary[index] = radius * Math.sin(angle);
    }
    const followed = correlation ? draws[correlation.channel] : undefined;
    if (correlation && followed) {
      const own = Math.sqrt(1 - correlation.share ** 2);
      for (let index = 0; index < count; index++) {
        draw.real[index] = correlation.share * takeOne(followed.real, index) + own * takeOne(draw.real, index);
        draw.imaginary[index] =
          correlation.share * takeOne(followed.imaginary, index) + own * takeOne(draw.imaginary, index);
      }
    }
    draws.push(draw);
    // The inverse transform as the forward one over the conjugate, whose real part is the field's
    const [real, imaginary] = [new Float64Array(count), new Float64Array(count)];
    for (let index = 0; index < count; index++) {
      const bin = bins[index];
      const amplitude = (bin === undefined ? 0 : takeOne(amplitudes, bin)) * Math.sqrt(count);
      real[index] = takeOne(draw.real, index) * amplitude;
      imaginary[index] = -takeOne(draw.imaginary, index) * amplitude;
    }
    transformFourierGrid(real, imaginary, width, height);
    // The real part of a field of random phases holds half its variance
    const field = Float32Array.from(real, (value) => mean + (value / count) * Math.SQRT2);
    if (!quantiles) return field;
    const bandRows = height / quantiles.length;
    for (const [band, bandQuantiles] of quantiles.entries()) {
      const bandField = field.subarray(band * bandRows * width, (band + 1) * bandRows * width);
      const sorted = bandField.toSorted();
      const last = Math.max(sorted.length - 1, 1);
      // Values that tie take the ranks they span in turn, so the band still reaches both its ends
      const tieOffsetMap = new Map<number, number>();
      for (let index = 0; index < bandField.length; index++) {
        const value = takeOne(bandField, index);
        const under = countUnder(sorted, value);
        const isTied = sorted[under + 1] === value;
        const offset = isTied ? (tieOffsetMap.get(value) ?? 0) : 0;
        if (isTied) tieOffsetMap.set(value, offset + 1);
        bandField[index] = readQuantile(bandQuantiles, (under + offset) / last);
      }
    }
    return field;
  });
};

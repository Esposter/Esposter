import { CLOUD_SHADOW_SPECTRUM_FALLOFF } from "#src/atmosphere/constants";
import { SPECTRAL_ANGULAR_BIN_COUNT, SPECTRAL_RADIAL_BIN_COUNT } from "#src/noise/constants";
import { synthesizeSpectralNoise } from "#src/noise/synthesizeSpectralNoise";
import { createSeededRandom } from "#src/random/createSeededRandom";

// The clouds' shade over a tile of ground, a value a texel, row after row, the same at every edge: soft banks, each
// Texel holding the share of the tile that stands in deeper shade than it. So the texels under a cover are that share
// Of the ground, whatever the seed
export const computeCloudShadowField = (resolution: number, seed: number): Float32Array => {
  const amplitudes = Array.from({ length: SPECTRAL_RADIAL_BIN_COUNT * SPECTRAL_ANGULAR_BIN_COUNT }, (_bin, index) => {
    const band = Math.floor(index / SPECTRAL_ANGULAR_BIN_COUNT) / SPECTRAL_RADIAL_BIN_COUNT;
    return resolution ** (-CLOUD_SHADOW_SPECTRUM_FALLOFF * band);
  });
  const [field = new Float32Array()] = synthesizeSpectralNoise(
    { channels: [{ amplitudes, mean: 0, quantiles: [[0, 1]] }], height: resolution, width: resolution },
    createSeededRandom(seed),
  );
  return field;
};

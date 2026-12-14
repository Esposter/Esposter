import type { Instrument } from "#src/models/audio/Instrument";

// Spread synthesized harmonics over the cycle with Schroeder phases. Keep the sine phases used to fit
// A recorded layer, since changing them also changes interference with the recording.
export const createInstrumentWave = (
  context: BaseAudioContext,
  { harmonics, recordings }: Pick<Instrument, "harmonics" | "recordings">,
): PeriodicWave => {
  const real = new Float32Array(harmonics.length + 1);
  const imaginary = new Float32Array(harmonics.length + 1);
  for (const [index, amplitude] of harmonics.entries()) {
    const phase = recordings.length > 0 ? 0 : (-Math.PI * index * (index + 1)) / harmonics.length;
    real[index + 1] = amplitude * Math.sin(phase);
    imaginary[index + 1] = amplitude * Math.cos(phase);
  }
  return context.createPeriodicWave(real, imaginary, { disableNormalization: true });
};

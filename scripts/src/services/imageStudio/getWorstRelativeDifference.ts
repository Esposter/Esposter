import type { MeasuredBuild } from "#src/models/imageStudio/MeasuredBuild";

// The largest relative difference any of a build's measured calls shows, which is the figure the bar is held against
export const getWorstRelativeDifference = (measured: MeasuredBuild): number =>
  Math.max(
    measured.decoderMaxRelativeDifference,
    measured.denoiserMaxRelativeDifference,
    measured.encoderMaxRelativeDifference,
    measured.encoderRoundTripMaxRelativeDifference,
    measured.textEncoderMaxRelativeDifference,
  );
